import postgres from "postgres";

export const sql = postgres(process.env.DATABASE_URL ?? "postgres://localhost/parcel_relay");

export interface ShipmentLine {
  sku: string;
  quantity: number;
}

/**
 * Runs `apply` once per event id. A redelivered event is a no-op, so the
 * storefront's at-least-once delivery cannot create duplicate shipments.
 */
export async function onceForEvent(eventId: string, apply: (tx: postgres.TransactionSql) => Promise<void>): Promise<boolean> {
  return sql.begin(async (tx) => {
    const inserted = await tx`
      insert into processed_events (event_id) values (${eventId})
      on conflict (event_id) do nothing
      returning event_id
    `;
    if (inserted.length === 0) return false;
    await apply(tx);
    return true;
  });
}

export async function createShipment(tx: postgres.TransactionSql, orderId: string, lines: ShipmentLine[]): Promise<void> {
  const [row] = await tx<{ id: string }[]>`
    insert into shipments (order_id, status) values (${orderId}, 'pending')
    on conflict (order_id) where status <> 'cancelled' do nothing
    returning id
  `;
  if (!row) return;
  await tx`
    insert into shipment_lines ${tx(lines.map((l) => ({ shipment_id: row.id, sku: l.sku, quantity: l.quantity })))}
  `;
}

export async function cancelShipment(tx: postgres.TransactionSql, orderId: string): Promise<void> {
  await tx`update shipments set status = 'cancelled' where order_id = ${orderId} and status = 'pending'`;
}
