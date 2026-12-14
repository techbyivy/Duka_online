--CART TABLE
CREATE TABLE carts (
    cartid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customerid UUID UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (customerid) REFERENCES users(userid)
);

--CART ITEMS TABLE
CREATE TABLE cart_items (
    cart_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cartid UUID,
    productid UUID,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (cartid) REFERENCES carts(cartid),
    FOREIGN KEY (productid) REFERENCES products(productid),

    UNIQUE (cartid, productid)
);