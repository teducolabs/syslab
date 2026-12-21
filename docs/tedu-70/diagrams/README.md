# Sơ đồ SysLab cho khóa TEDU-70

Các file JSON trong thư mục này là sơ đồ mà bài học TEDU-70 yêu cầu "tự dựng" trong SysLab. Chúng được sinh bằng script (cùng `buildTemplateDiagram`, schema `DIAGRAM_SCHEMA_VERSION` = 2), đọc lại được bằng `parseDiagram`, và đã chạy thử trên engine headless (seed 1). Bản sao nằm ở `assets/mCC/` của từng chương trong repo tri thức TEDU.

## Cách mở

Trong editor SysLab: menu `...` trên thanh trên, chọn **Import JSON...**, chọn file. Sơ đồ thay thế nội dung canvas hiện tại.

Lưu ý: file JSON chỉ chứa sơ đồ (nút, tham số, đường nối). **Load profile**, thời lượng chạy và các thao tác (Flush cache, Kill, +200 ms latency, Fail 10%) không nằm trong file; đặt bằng tay theo bảng dưới. Mọi nút Users đã đặt `Users = 3000` để tốc độ gửi không bị giới hạn khi hệ thống chậm (mô hình closed-loop).

## Chương 1 đến 16

| File | Bài | Load profile | Chạy | Kết quả mong đợi (số mô phỏng, seed 1) |
|---|---|---|---|---|
| `m02-l03-cdn-hit-ratio.json` | M02-L03 | Baseline | 60 s; đổi **Cache hit ratio** của CDN 0.9 / 0.5 / 0; rồi 0.9 và **Flush cache** ở giây 40 (chạy 100 s) | 0.9: Origin 40 req/s, CPU 16%, p95 ~63 ms. 0.5: 200 req/s, CPU ~80%, p95 ~100 ms. 0: lỗi ~37%, p95 ~7 s. Flush: Origin vọt tới ~370 req/s, lỗi đỉnh ~19%, p95 đỉnh ~7 s, ổn lại khoảng giây 80 |
| `m03-l03-replication-read-replicas.json` | M03-L03 | Baseline | 40 s cho mỗi giá trị **Read replicas** 0 / 1 / 2 / 4 | R=0: lỗi ~50%, p95 ~1,2 s. R=1: lỗi ~17%. R=2: hết lỗi, CPU ~94%, lag 300 đến 440 ms, Stale reads 3 đến 7%. R=4: CPU ~72%, p95 ~30 ms. Với R=2 đặt **Read after write** = 100: Stale reads ~50% |
| `m03-l04-sharding-shards.json` | M03-L04 | Baseline | 40 s cho **Shards** 1 / 2 / 3 / 4 | 1: lỗi ~60%. 2: lỗi ~20%. 3: hết lỗi, CPU ~84%, p95 ~29 ms. 4: CPU ~63% |
| `m03-l07-query-time-and-replica.json` | M03-L07 | Baseline | 60 s; đổi **Rate**, **Query time**, **Read replicas** theo bài | Query 250 ms, 5 req/s: CPU ~63%, p95 ~0,9 s. 20 req/s: lỗi ~70%. Query 2 ms: 20 req/s p95 ~24 ms; 800 req/s CPU 80%; 1500 req/s lỗi ~33%. Thêm 1 replica + Read after write 100: hết lỗi, Stale reads ~31% |
| `m06-l02-load-balancing-3-api.json` | M06-L02, M06-L04 | Baseline | 60 s; bật **+200 ms latency** trên `api3` rồi đổi **Algorithm**; đặt **Weight** đường Nginx đến api1 = 3 | Chưa lỗi: ~100 req/s mỗi api, p95 ~53 ms. api3 chậm + Round robin: api3 vẫn ~100, p95 ~250 ms. Least connections: api3 ~11, p95 ~66 ms. Weight 3: ~182 / 61 / 61 |
| `m09-l03-sync-call-chain.json` | M09-L03 | Baseline | 60 s; bấm **Fail 10%** trên Payment, rồi Inventory, rồi Order | p50 ~65 ms (một service ~27 ms). Lỗi phía client: ~10%, ~19%, ~27% |
| `m10-l02-rate-limit-per-instance.json` | M10-L02 | Baseline | 30 s | Qua ~15 req/s (3 x 5), bị chặn ~22% cả 30 s |
| `m10-l02-rate-limit-shared-counter.json` | M10-L02 | Baseline | 30 s | Qua ~5 req/s, bị chặn ~73% |
| `m10-l04-rate-limiter-bucket.json` | M10-L04 | Baseline | 30 s | Qua ~155 trên 564 request, bị chặn ~73%. Burst 0: ~76%. Rate limit 10: ~48% |
| `m11-l03-capacity-current.json` | M11-L03 | Baseline (Rate 450 rồi 520), sau đó **Flash crowd** (Rate 270) | 60 s Baseline, 90 s Flash crowd | 450: PostgreSQL ~90%, p95 ~130 ms. 520: PostgreSQL 100%, p95 ~1,1 s, lỗi ~3 đến 4%. Flash: API và PostgreSQL 100%, lỗi ~60%, throughput ~500 |
| `m11-l03-capacity-proposed.json` | M11-L03 | Flash crowd | 90 s | API ~68%, PostgreSQL ~65%, p95 ~78 ms, không lỗi |
| `m14-l01-one-vps.json` | M14-L01, M14-L03 | Baseline | 60 s; đổi Rate của Shoppers 10 / 100 / 200 / 400 | 10: p95 ~50 ms, API ~4%. 100: API ~40%. 200: API ~80%, p95 ~97 ms. 400: API 100%, lỗi ~2%, p95 hàng chục giây |
| `m14-l03-one-vps-read-replica.json` | M14-L03 | Baseline | 60 s, dùng với **Compare** | Chi phí ~258 USD/tháng, p95 ~50 ms |
| `m14-l03-one-vps-two-api.json` | M14-L03 | Baseline | 60 s, dùng với **Compare** | Chi phí ~222 USD/tháng (một VPS: ~162), p95 ~50 ms; ở Rate 400 vẫn p95 ~90 ms, không lỗi |

Số trên là số mô phỏng, không phải số đo. Phiên bản SysLab khác (bảng giá, engine) có thể lệch nhẹ.
