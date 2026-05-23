export interface Department {
  id: number;
  name: string;
  address: string | null;
  created_at: string;
}

export interface Warehouse {
  id: number;
  name: string;
  location: string | null;
  created_at: string;
}

export interface Product {
  id: number;
  code: string;
  name: string;
  description: string | null;
  unit: string;
  created_at: string;
}

export interface InventoryReceiptItem {
  id: number;
  receipt_id: number;
  product_id: number;
  document_quantity: string;
  actual_quantity: string;
  unit_price: string;
  total_price: string;
  product_code?: string;
  product_name?: string;
  product_unit?: string;
}

export interface InventoryReceipt {
  id: number;
  receipt_no: string;
  receipt_date: string;
  department_id: number | null;
  warehouse_id: number | null;
  delivered_by: string | null;
  received_by: string | null;
  accountant: string | null;
  warehouse_keeper: string | null;
  reference_document: string | null;
  debit_account: string | null;
  credit_account: string | null;
  total_amount: string;
  total_amount_text: string | null;
  attached_documents_count: number;
  note: string | null;
  department_name?: string;
  warehouse_name?: string;
  items?: InventoryReceiptItem[];
}

export interface ReceiptItemInput {
  product_id: number;
  document_quantity: number;
  actual_quantity: number;
  unit_price: number;
}

export interface DepartmentSpending {
  department_id: number;
  department_name: string;
  total_spent: string;
  receipt_count: number;
}

export interface DashboardStats {
  departments: DepartmentSpending[];
  grand_total: string;
  receipt_count: number;
}

export interface ReceiptFormInput {
  receipt_date: string;
  department_id: number | null;
  warehouse_id: number | null;
  delivered_by: string;
  received_by: string;
  accountant: string;
  warehouse_keeper: string;
  reference_document: string;
  debit_account: string;
  credit_account: string;
  total_amount_text: string;
  attached_documents_count: number;
  note: string;
  items: ReceiptItemInput[];
}
