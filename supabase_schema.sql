create table if not exists public.orders (id text primary key,status text not null default '待确认',order_data jsonb not null,created_at timestamptz not null default now());
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
alter table public.orders enable row level security;
-- service_role key 仅在服务端环境变量使用，不得放进前端。
