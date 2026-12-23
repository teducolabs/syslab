# API image. Build context is src/.
# The SDK runs on the build machine's own architecture and cross-publishes, so arm64 needs no emulation.
FROM --platform=$BUILDPLATFORM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG TARGETARCH
WORKDIR /src

# Project files first, so the restore layer is reused until a dependency changes
COPY backend/Directory.Build.props backend/Directory.Packages.props ./
COPY backend/SystemDesign.Api/SystemDesign.Api.csproj SystemDesign.Api/
COPY backend/SystemDesign.Application/SystemDesign.Application.csproj SystemDesign.Application/
COPY backend/SystemDesign.Domain/SystemDesign.Domain.csproj SystemDesign.Domain/
COPY backend/SystemDesign.Infrastructure/SystemDesign.Infrastructure.csproj SystemDesign.Infrastructure/
RUN dotnet restore SystemDesign.Api/SystemDesign.Api.csproj -a $TARGETARCH

COPY backend/ ./
RUN dotnet publish SystemDesign.Api/SystemDesign.Api.csproj -c Release -a $TARGETARCH --self-contained false --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app ./
USER $APP_UID
ENTRYPOINT ["dotnet", "SystemDesign.Api.dll"]
