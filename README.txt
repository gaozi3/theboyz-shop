THE BOYZ 云端订单同步版｜Render + Supabase

功能：顾客在任意设备提交后，写入同一云数据库；团长任意设备打开后台，刷新即可查看订单。保留原商品、成员款、价格计算、状态、额度统计与CSV导出。

部署：
1) 注册 Supabase 并创建项目。
2) Supabase SQL Editor 执行 supabase_schema.sql。
3) Project Settings / API 获取 Project URL 与 service_role secret key。
4) 将本目录代码上传到你自己的 GitHub 仓库（不要上传顾客订单数据、密钥）。
5) Render 创建 Web Service 连接仓库；Build Command: npm install；Start Command: npm start。
6) Render Environment 设置 SUPABASE_URL、SUPABASE_SERVICE_ROLE_KEY、ADMIN_PASSWORD（自设长密码）。
7) 部署后用 Render 提供的 HTTPS 网站链接访问，顾客与团长共用同一网站。

迁移旧订单：
旧项目 data/db.json 如有订单，将其放入本项目 data/db.json（不要放到公开仓库）。本地设置 SUPABASE_URL 与 SUPABASE_SERVICE_ROLE_KEY，运行 npm install 后执行 node migrate-orders.js ./data/db.json。迁移成功后核对订单并保留备份。

安全：
service_role key 仅放 Render Environment 或本地私密变量，不能放 public/ 前端或公开仓库。订单包含联系方式及地址，请保护管理员密码。当前沿用教程的口令式管理员鉴权，后续可升级为正式会话登录和限流。定期导出CSV备份。
Render免费实例可能冷启动；Supabase免费套餐有使用限制。后台目前手动点击“刷新订单”查看最新数据。
