export function requireFirstRow<Row>(rows: Row[], context: string): Row {
  const [row] = rows;

  if (!row) {
    throw new Error(`${context} returned no row`);
  }

  return row;
}
