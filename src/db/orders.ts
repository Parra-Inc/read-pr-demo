import postgres from "postgres";

export const sql = postgres(process.env.DATABASE_URL ?? "postgres://localhost/parcel_relay");

export interface ShipmentLine {
  sku: string;
  quantity: number;
}

export async function createShipment(orderId: string, lines: ShipmentLine[]): Promise<string> {
  const [row] = await sql<{ id: string }[]>`
    insert into shipments (order_id, status) values (${orderId}, 'pending') returning id
  `;
  for (const line of lines) {
    await sql`insert into shipment_lines (shipment_id, sku, quantity) values (${row.id}, ${line.sku}, ${line.quantity})`;
  }
  return row.id;
}

export async function cancelShipment(orderId: string): Promise<void> {
  await sql`update shipments set status = 'cancelled' where order_id = ${orderId} and status = 'pending'`;
}
