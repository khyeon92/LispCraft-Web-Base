# 1.9.60 — local DWG compatibility fallback

- Existing acadrust reader/writer and safety checks remain the primary path. A separate browser worker is invoked only for the explicit source/converted entity type-count preservation error, for DWG inputs up to 8 MiB. Output must pass the independent ownership, geometry, viewport, layout and supported-entity checks; unsafe output never leaves the worker.
- Browser downloads only same-origin runtime assets; drawing bytes remain local. Cancelled or superseded opens terminate workers; 120s per worker; result cap 64 MiB. No login/server or changes to DXF save behavior.
- Local compatibility and independent conversion semantic checks passed; test source files remained unchanged. Public/synthetic primary-reader successes do not download the fallback; public unsupported case remains rejected. Real browser cancellation and size checks passed. This does not imply all DWGs or all unsupported entities can be handled.
- ACadSharp 3.8.67 MIT and .NET browser-WASM runtime 10.0.16 license and third-party notices are included.
