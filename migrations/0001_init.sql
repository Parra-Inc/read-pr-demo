create table shipments (
  id uuid primary key default gen_random_uuid(),
  order_id text not null,
  status text not null check (status in ('pending', 'shipped', 'cancelled')),
  created_at timestamptz not null default now()
);

create table shipment_lines (
  shipment_id uuid not null references shipments (id) on delete cascade,
  sku text not null,
  quantity integer not null check (quantity > 0)
);
