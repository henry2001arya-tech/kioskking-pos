CREATE TABLE purchase_bills (

    id BIGSERIAL PRIMARY KEY,

    supplier_name VARCHAR(150),

    bill_number VARCHAR(100),

    total_amount DECIMAL(12,2),

    gst_amount DECIMAL(12,2) DEFAULT 0,

    bill_image_url TEXT,

    purchase_date DATE,

    notes TEXT,

    uploaded_by VARCHAR(100),

    created_at TIMESTAMP DEFAULT NOW()

);