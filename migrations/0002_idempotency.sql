create table processed_events (
  event_id text primary key,
  processed_at timestamptz not null default now()
);

create unique index shipments_order_id_active
  on shipments (order_id) where status <> 'cancelled';
