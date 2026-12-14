-- ============================================================================
-- WARCOFFE 13 - HAPUS SELURUH DATA DUMMY UJI COBA
-- Menghapus hanya data ber-ID 'demo-' (data asli tidak tersentuh).
-- ============================================================================

BEGIN;

DELETE FROM sales_transaction_items WHERE transaction_id LIKE 'demo-tx-%';
DELETE FROM sales_transactions WHERE id LIKE 'demo-tx-%';
DELETE FROM expenses WHERE id LIKE 'demo-exp-%';

-- Kembalikan stok ke "Belum Diisi" hanya untuk produk yang riwayat stoknya seluruhnya dummy
UPDATE menu_items m
SET current_stock = NULL, min_stock_threshold = NULL, updated_at = NOW()
WHERE EXISTS (SELECT 1 FROM stock_movements s WHERE s.menu_item_id = m.id AND s.id LIKE 'demo-stk-%')
  AND NOT EXISTS (SELECT 1 FROM stock_movements s WHERE s.menu_item_id = m.id AND s.id NOT LIKE 'demo-stk-%');

DELETE FROM stock_movements WHERE id LIKE 'demo-stk-%';

COMMIT;
