using System.Text.Json;
using FluentAssertions;
using SystemDesign.Application.Common;
using SystemDesign.Domain.Configuration;
using SystemDesign.Domain.Enums;
using SystemDesign.Domain.Models;

namespace SystemDesign.Tests.Catalog;

/// <summary>
/// Ensures the backend ComponentKind enum always matches the shared catalog in src/shared/catalog
/// </summary>
public class ComponentCatalogTests
{
    private static string FindCatalogFile(string fileName)
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null)
        {
            var candidate = Path.Combine(directory.FullName, "src", "shared", "catalog", fileName);
            if (File.Exists(candidate))
            {
                return candidate;
            }
            directory = directory.Parent;
        }

        throw new FileNotFoundException($"Could not find src/shared/catalog/{fileName} walking up from {AppContext.BaseDirectory}");
    }

    private static string ToJsonName(ComponentKind kind) =>
        JsonSerializer.Serialize(kind).Trim('"');

    [Fact]
    public void ComponentKindEnum_ShouldMatchSharedCatalog()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(FindCatalogFile("component-kinds.json")));
        var catalogKinds = document.RootElement.GetProperty("kinds")
            .EnumerateArray()
            .Select(k => k.GetProperty("id").GetString())
            .ToList();

        var enumKinds = Enum.GetValues<ComponentKind>().Select(ToJsonName).ToList();

        enumKinds.Should().BeEquivalentTo(catalogKinds);
    }

    [Fact]
    public void EveryCatalogComponent_ShouldUseKnownKind()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(FindCatalogFile("components.json")));
        var knownKinds = Enum.GetValues<ComponentKind>().Select(ToJsonName).ToHashSet();

        var unknown = document.RootElement.GetProperty("components")
            .EnumerateArray()
            .Select(c => c.GetProperty("kind").GetString())
            .Where(kind => kind is null || !knownKinds.Contains(kind))
            .ToList();

        unknown.Should().BeEmpty();
    }

    [Fact]
    public void DiagramContent_ShouldRoundTripFrontendJson()
    {
        // Exactly the format the frontend sends (diagram/model.ts, schema v2)
        const string json = """
            {
              "schemaVersion": 2,
              "nodes": [
                { "id": "db", "kind": "relationalDb", "componentId": "aws-rds", "label": "Primary DB",
                  "params": { "vcpu": 4, "queryMs": 5.5, "maxConnections": 200 }, "zone": "a", "position": { "x": 760, "y": 0 } },
                { "id": "users", "kind": "trafficSource", "componentId": "users", "label": "Users",
                  "params": { "users": 100, "requestsPerSecond": 100 }, "position": { "x": 0, "y": 0 } }
              ],
              "edges": [ { "id": "users->db", "source": "users", "target": "db", "latencyMs": 2 } ]
            }
            """;

        var diagram = JsonSerializer.Deserialize<DiagramContent>(json, JsonSerializerOptions.Web);

        diagram.Should().NotBeNull();
        diagram!.SchemaVersion.Should().Be(2);
        var db = diagram.Nodes[0];
        db.Kind.Should().Be(ComponentKind.RelationalDb);
        db.Params.Should().ContainKey("queryMs").WhoseValue.Should().Be(5.5);
        db.Position.Should().Be(new Position(760, 0));
        diagram.Edges[0].Weight.Should().BeNull();
        diagram.Edges[0].LatencyMs.Should().Be(2);

        var roundTrip = JsonSerializer.Serialize(diagram, JsonConfig.CompactOptions);
        roundTrip.Should().Contain("\"kind\":\"relationalDb\"");
        roundTrip.Should().Contain("\"kind\":\"trafficSource\"");
        roundTrip.Should().NotContain("\"weight\"");
    }

    [Fact]
    public void DiagramContent_ShouldAcceptSupportToolWithoutParams()
    {
        const string json = """{ "schemaVersion": 2, "nodes": [ { "id": "g", "kind": "supportTool", "componentId": "grafana", "label": "Grafana", "params": {}, "position": { "x": 0, "y": 0 } } ], "edges": [] }""";

        DiagramContentValidator.Validate(json).Should().BeNull();
    }

    [Fact]
    public void DiagramContent_ShouldReadNodeNetworkAndCluster()
    {
        const string json = """{ "schemaVersion": 2, "nodes": [ { "id": "s", "kind": "server", "componentId": "aws-ec2", "label": "API", "params": {}, "network": "private", "cluster": true, "namespace": "shop", "position": { "x": 1, "y": 2 } } ], "edges": [] }""";

        DiagramContentValidator.Validate(json).Should().BeNull();
        var node = JsonSerializer.Deserialize<DiagramContent>(json, JsonSerializerOptions.Web)!.Nodes.Single();
        node.Network.Should().Be("private");
        node.Cluster.Should().BeTrue();
        node.Namespace.Should().Be("shop");
        node.Position.Should().Be(new Position(1, 2));
    }

    [Fact]
    public void DiagramContent_WithUnknownKind_ShouldFail()
    {
        const string json = """{ "schemaVersion": 2, "nodes": [ { "id": "x", "kind": "mainframe", "componentId": "x", "label": "X", "params": {} } ], "edges": [] }""";

        var act = () => JsonSerializer.Deserialize<DiagramContent>(json, JsonSerializerOptions.Web);

        act.Should().Throw<JsonException>();
    }
}
