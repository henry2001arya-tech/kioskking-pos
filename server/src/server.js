require('dotenv').config()
const auth =
  require('./middleware/auth')

const express = require('express')
const path = require('path')
const http = require('http')
const { Server } = require('socket.io')

const cors = require('cors')
const { Pool } = require('pg')

const app = express()

app.use((req,res,next)=>{


  next()
})
const rateLimit = require('express-rate-limit')
const server = http.createServer(app)

const io = new Server(server,{
  cors:{
    origin:'*',
    methods:['GET','POST']
  }
})
const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
      }
    : {
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE,
      }
)
let appSettings = {
  kiosk_ordering_enabled: true,
  kitchen_mode: false,
  game_enabled: true
}
let menuCache = {}
let menuLoading = 0

async function loadSettings() {

  const result = await pool.query(`
    SELECT
      setting_key,
      setting_value
    FROM settings
  `)

  result.rows.forEach(row => {

    appSettings[row.setting_key] =
      row.setting_value === 'true'

  })

}
async function loadMenuCache() {

  if (menuLoading === 1) {
    return
  }

  menuLoading = 1

  try {

    const result = await pool.query(
      `
      SELECT
        m.id,
        m.item_code,
        m.name,
        m.description,
        m.price,
        m.tax_percent,
        m.image_url,
        m.is_available,
        m.is_archived,

        c.id AS category_id,
        c.name AS category_name

      FROM menu_items m

      LEFT JOIN categories c
        ON m.category_id = c.id

      WHERE
        m.is_archived = false
        AND (c.active = true OR c.active IS NULL)

      ORDER BY
        c.sort_order ASC,
        m.name ASC
      `
    )

    const groupedMenu = {}

    for (const item of result.rows) {

      const category = item.category_name

      if (!groupedMenu[category]) {
        groupedMenu[category] = []
      }

      groupedMenu[category].push(item)
    }

    menuCache = groupedMenu

    
  } catch (err) {

    console.error('Menu cache refresh failed')
    console.error(err)

  } finally {

    menuLoading = 0

  }

}
pool.query('SELECT NOW()')
  .then(() => {
    console.log('DB CONNECTED')
  })
  .catch(err => {
    console.error('DB FAILED')
    console.error(err)
  })


app.use(cors())
const createOrderLimiter = rateLimit({

  windowMs: 60 * 1000,

  max: 10,

  message: {
    error:'Too many orders. Please try again later.'
  },

  standardHeaders:true,

  legacyHeaders:false

})

app.use(express.json())

app.use(express.urlencoded({
  extended: true
}))

app.use(
  '/uploads',
  express.static('/app/uploads')
)
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

app.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body

    const result = await pool.query(
      `
      SELECT
        u.*,
        p.dashboard,
        p.pos,
        p.kitchen,
        p.inventory,
        p.settings,
        p.rewards
      FROM users u
      LEFT JOIN user_permissions p
        ON p.user_id = u.id
      WHERE u.username = $1
      AND u.active = true
      `,
      [username]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      })
    }

    const user = result.rows[0]

    const validPassword = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password'
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        store_id: user.store_id,
        terminal_code: user.terminal_code
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d'
      }
    )
    
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        role: user.role,
        store_id: user.store_id,
        terminal_code: user.terminal_code,

        permissions: {
          dashboard: user.dashboard,
          pos: user.pos,
          kitchen: user.kitchen,
          inventory: user.inventory,
          settings: user.settings,
          rewards: user.rewards
        }
      }
    })

  } catch (err) {
    console.error(err)

    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})
app.post('/login',auth, async (req,res)=>{

  try{

    const {
      username,
      password
    } = req.body

    const result = await pool.query(

      `
      SELECT
        id,
        username,
        full_name,
        role,
        terminal_code,
        store_id
      FROM users
      WHERE username = $1
      AND password_hash = $2
      AND active = true
      `,
      [username,password]
    )

    if(result.rows.length === 0){

      return res.status(401).json({
        error:'Invalid credentials'
      })
    }

    const user = result.rows[0]

    res.json({

      success:true,

      user:{
        id:user.id,
        username:user.username,
        fullName:user.full_name,
        role:user.role,
        terminalCode:user.terminal_code,
        storeId:user.store_id
      }
    })

  }catch(err){

    console.error(err)

    res.status(500).json({
      error:'Login failed'
    })
  }
})
// =========================================
// UPDATE MENU
// =========================================
app.put('/admin/menu/:id',auth, async (req, res) => {

  try {

    const { id } = req.params

    const {
      name,
      price,
      category_id,
      tax_percent,
      is_available,
      is_archived
    } = req.body

    const result = await pool.query(
      `
      UPDATE menu_items
      SET
        name = $1,
        price = $2,
        category_id = $3,
        tax_percent = $4,
        is_available = $5,
        is_archived = $6
      WHERE id = $7
      RETURNING *
      `,
      [
        name,
        price,
        category_id,
        tax_percent,
        is_available,
        is_archived,
        id
      ]
    )

    await loadMenuCache()

    io.emit('menu-refresh')

    res.json(result.rows[0])

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})

// =========================================
// ADD NEW ITEM IN MENU
// =========================================
app.post('/admin/menu',auth, async (req, res) => {

  try {

    const {
      category_id,
      item_code,
      name,
      price,
      tax_percent,
      is_available,
      is_archived
    } = req.body

    const existing = await pool.query(
      `
      SELECT id
      FROM menu_items
      WHERE item_code = $1
      `,
      [item_code]
    )

    if(existing.rows.length > 0){

      return res.status(400).json({
        error:'Item code already exists'
      })

    }

    const result = await pool.query(
      `
      INSERT INTO menu_items
      (
        category_id,
        item_code,
        name,
        price,
        tax_percent,
        is_available,
        is_archived
      )
      VALUES
      (
        $1,$2,$3,$4,$5,$6,$7
      )
      RETURNING *
      `,
      [
        category_id,
        item_code,
        name,
        price,
        tax_percent,
        is_available,
        is_archived ?? false
      ]
    )

    await loadMenuCache()

    io.emit('menu-refresh')
    
    res.json(result.rows[0])

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error:'failed'
    })

  }

})

// =========================================
// GAME REWARDS
// =========================================
app.get('/game/rewards', auth, async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT
        customer_uid,
        name,
        phone,
        highest_score,
        last_reward_score,
        reward_count,
        last_reward_at,
        (highest_score > last_reward_score) AS eligible
      FROM customers
      WHERE
          highest_score > 0
          AND phone IS NOT NULL
          AND TRIM(phone) <> ''
      ORDER BY highest_score DESC
      LIMIT 5
    `)

    res.json({
      success: true,
      rewards: result.rows
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })

  }

})

// =========================================
// GIVE REWARD
// =========================================

app.post('/rewards/:customer_uid', auth, async (req, res) => {

  try {

    const { customer_uid } = req.params

    const result = await pool.query(
      `
      SELECT
        highest_score,
        last_reward_score,
        reward_count
      FROM customers
      WHERE customer_uid = $1
      `,
      [customer_uid]
    )

    if (result.rows.length === 0) {

      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      })

    }

    const customer = result.rows[0]

    if (
      customer.highest_score <=
      customer.last_reward_score
    ) {

      return res.status(400).json({
        success: false,
        error: 'Reward already claimed'
      })

    }

    await pool.query(
      `
      UPDATE customers
      SET
        last_reward_score = highest_score,
        reward_count = reward_count + 1,
        last_reward_at = NOW()
      WHERE customer_uid = $1
      `,
      [customer_uid]
    )

    res.json({
      success: true,
      message: 'Reward issued successfully.'
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })

  }

})
// =========================================
// REFRESH MENU SCREENS
// =========================================

app.post('/admin/refresh-menu', auth,async (req, res) => {

  try {

    await loadMenuCache()
    io.emit('menu-refresh')

    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})

// =========================================
// DELETE MENU ITEM
// =========================================
app.delete('/admin/menu/:id', auth,async (req, res) => {

  try {

    const { id } = req.params

    await pool.query(
      `
      DELETE FROM menu_items
      WHERE id = $1
      `,
      [id]
    )
    
    await loadMenuCache()
    
    io.emit('menu-refresh')
    
    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})
// =========================================
// HEALTH
// =========================================
app.get('/health',auth,async (req,res)=>{

  try{

    await pool.query(
      'SELECT 1'
    )

    res.json({
      status:'ok',
      db:'connected'
    })

  }catch(err){

    res.status(500).json({
      status:'error',
      db:'disconnected'
    })
  }
})
// =========================================
// TERMINALS
// =========================================

app.get('/terminals',auth, async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT *
      FROM terminals
      WHERE active = true
      ORDER BY id ASC
      `
    )

    res.json(result.rows)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})


// =========================================
// ADMIN MENU
// =========================================
app.get('/admin/menu', async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT
        m.id,
        m.item_code,
        m.name,
        m.description,
        m.price,
        m.tax_percent,
        m.image_url,
        m.is_available,
        m.is_archived,

        c.id AS category_id,
        c.name AS category_name

      FROM menu_items m

      LEFT JOIN categories c
      ON m.category_id = c.id

      ORDER BY
        c.sort_order ASC,
        m.name ASC
    `)

    res.json(result.rows)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})

// =========================================
// CATEGORIES 
// =========================================
app.get('/categories', async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT
        id,
        name
      FROM categories
      WHERE active = true
      ORDER BY sort_order ASC
    `)

    res.json(result.rows)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})

// =========================================
// MENU
// =========================================

app.get('/menu', async (req, res) => {

  try {

    // Cache is ready
    if (menuLoading === 0) {
      return res.json(menuCache)

    }

    // Cache refresh is in progress
    // Read directly from DB

    const result = await pool.query(
      `
      SELECT
        m.id,
        m.item_code,
        m.name,
        m.description,
        m.price,
        m.tax_percent,
        m.image_url,
        m.is_available,
        m.is_archived,

        c.id AS category_id,
        c.name AS category_name

      FROM menu_items m

      LEFT JOIN categories c
        ON m.category_id = c.id

      WHERE
        m.is_archived = false
        AND (c.active = true OR c.active IS NULL)

      ORDER BY
        c.sort_order ASC,
        m.name ASC
      `
    )

    const groupedMenu = {}

    for (const item of result.rows) {

      const category = item.category_name

      if (!groupedMenu[category]) {
        groupedMenu[category] = []
      }

      groupedMenu[category].push(item)

    }

    res.json(groupedMenu)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})


// =========================================
// CREATE INVENTORY ITEM
// =========================================

app.post('/inventory/items',auth, async (req, res) => {

  try {

    const {
      item_name,
      item_code,
      category,
      unit,
      min_stock_level,
      critical_stock_level,
      last_purchase_cost
    } = req.body

    const result = await pool.query(
      `
      INSERT INTO inventory_items (
        item_name,
        item_code,
        category,
        unit,
        min_stock_level,
        critical_stock_level,
        last_purchase_cost
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7
      )
      RETURNING *
      `,
      [
        item_name,
        item_code,
        category,
        unit,
        min_stock_level || 0,
        critical_stock_level || 0,
        last_purchase_cost || 0
      ]
    )

    res.json({
      success: true,
      item: result.rows[0]
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// INVENTORY TRANSACTION POST
// =========================================

app.post('/inventory/transactions',auth, async (req, res) => {

  const client = await pool.connect()

  try {

    await client.query('BEGIN')

    const {
      item_id,
      transaction_type,
      quantity,
      last_purchase_cost,
      reason,
      notes,
      reference_type,
      reference_id,
      created_by
    } = req.body

    if (!item_id) {

      throw new Error('Item is required')
    }

    if (
      quantity === undefined ||
      quantity === null ||
      quantity === ''
    ) {

      throw new Error('Quantity is required')
    }

    const parsedQty = Number(quantity)

    if (isNaN(parsedQty)) {

      throw new Error('Invalid quantity')
    }

    if (parsedQty === 0) {

      throw new Error(
        'Quantity cannot be 0'
      )
    }

    const itemResult = await client.query(
      `
      SELECT *
      FROM inventory_items
      WHERE id = $1
      `,
      [item_id]
    )

    if (itemResult.rows.length === 0) {

      throw new Error(
        'Inventory item not found'
      )
    }

    const item = itemResult.rows[0]

    const previousStock =
      Number(item.current_stock)

    const newStock =
      previousStock + parsedQty

    if (newStock < 0) {

      throw new Error(
        'Stock cannot go below 0'
      )
    }

    await client.query(
      `
      INSERT INTO inventory_transactions (
        item_id,
        transaction_type,
        quantity,
        previous_stock,
        new_stock,
        notes,
        reference_type,
        reference_id,
        created_by
      )
      VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9
      )
      `,
      [
        item_id,
        transaction_type,
        parsedQty,
        previousStock,
        newStock,
        notes || reason || null,
        reference_type || null,
        reference_id || null,
        created_by || null
      ]
    )
    const unitCost = parsedQty > 0 ? Number(last_purchase_cost || 0) / parsedQty : 0

    await client.query(
      `
      UPDATE inventory_items
     SET current_stock = $1, 
     last_purchase_cost = $2, 
     updated_at = NOW() 
     WHERE id = $3 
     `, 
     [ newStock, unitCost, item_id ]
    )

    await client.query('COMMIT')

    res.json({
      success: true,
      previous_stock: previousStock,
      new_stock: newStock
    })

  } catch (err) {

    await client.query('ROLLBACK')

    console.error(err)

    res.status(500).json({
      error: err.message || 'failed'
    })

  } finally {

    client.release()
  }
})


// =========================================
// INVENTORY DASHBOARD
// =========================================

app.get('/inventory/dashboard',auth, async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT
        COUNT(*) AS total_items,

        COUNT(*) FILTER (
          WHERE current_stock <= critical_stock_level
        ) AS critical_items,

        COUNT(*) FILTER (
          WHERE current_stock > critical_stock_level
          AND current_stock <= min_stock_level
        ) AS low_items,

        COUNT(*) FILTER (
          WHERE current_stock > min_stock_level
        ) AS healthy_items

      FROM inventory_items
      WHERE is_active = true
      `
    )

    res.json(result.rows[0])

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// INVENTORY TRANSACTIONS
// =========================================

app.get('/inventory/transactions',auth, async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT
        t.*,
        i.item_name,
        i.item_code,
        i.unit

      FROM inventory_transactions t

      LEFT JOIN inventory_items i
      ON t.item_id = i.id

      ORDER BY t.created_at DESC
      `
    )

    res.json(result.rows)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})



// =========================================
// INVENTORY ITEMS
// =========================================

app.get('/inventory/items' ,auth, async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT *
      FROM inventory_items
      WHERE is_active = true
      ORDER BY item_name ASC
      `
    )

    res.json(result.rows)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})


// =========================================
// TODAY PURCHASES
// =========================================

app.get('/inventory/purchases/today',auth, async (req, res) => {

  try {

    const purchasesResult = await pool.query(
      `
      SELECT
        t.id,
        t.quantity,
        t.created_at,

        i.item_name,
        i.unit,
        i.last_purchase_cost,

        (
          t.quantity * i.last_purchase_cost
        ) AS total_amount

      FROM inventory_transactions t

      LEFT JOIN inventory_items i
      ON t.item_id = i.id

      WHERE
        t.transaction_type = 'PURCHASE'
        AND DATE(t.created_at) = CURRENT_DATE

      ORDER BY t.created_at DESC
      `
    )

    const summaryResult = await pool.query(
      `
      SELECT

        COALESCE(
          SUM(
            t.quantity *
            i.last_purchase_cost
          ),
          0
        ) AS total_spend,

        COUNT(DISTINCT t.item_id) 
        AS total_items
      FROM inventory_transactions t

      LEFT JOIN inventory_items i
      ON t.item_id = i.id

      WHERE
        t.transaction_type = 'PURCHASE'
        AND DATE(t.created_at) = CURRENT_DATE
      `
    )

    res.json({

      total_spend:
        Number(
          summaryResult.rows[0].total_spend
        ),

      total_items:
        Number(
          summaryResult.rows[0].total_items
        ),

      purchases:
        purchasesResult.rows

    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// SALES SUMMARY
// =========================================
app.get('/sales/summary', auth, async (req,res) => {

  try {

    const { fromDate, toDate } = req.query

    const result = await pool.query(
      `
      SELECT

        COUNT(DISTINCT o.id) AS total_orders,

        COALESCE(SUM(op.amount),0)
        AS total_sales,

        COALESCE(
          SUM(
            CASE
              WHEN op.payment_type='cash'
              THEN op.amount
            END
          ),
          0
        ) AS cash_total,

        COALESCE(
          SUM(
            CASE
              WHEN op.payment_type='upi'
              THEN op.amount
            END
          ),
          0
        ) AS upi_total,

        COALESCE(
          SUM(
            CASE
              WHEN op.payment_type='card'
              THEN op.amount
            END
          ),
          0
        ) AS card_total

      FROM order_payments op

      JOIN orders o
        ON o.id = op.order_id

      WHERE
        op.status = 'confirmed'
        AND DATE(o.created_at)
            BETWEEN $1 AND $2
      `,
      [fromDate,toDate]
    )

    res.json(result.rows[0])

  } catch(err){

    console.error(err)

    res.status(500).json({
      error:'failed'
    })
  }
})

// =========================================
// GET ORDERS
// =========================================

app.get('/orders', auth, async (req, res) => {

  try {

    const { from, to } = req.query

    if (!from || !to) {
      return res.status(400).json({
        error: 'from and to are required'
      })
    }

    const ordersResult = await pool.query(
      `
      SELECT
        id,
        local_id,
        order_number,
        token_number,
        total_amount,
        payment_method,
        payment_status,
        order_status,
        order_source,
        customer_name,
        customer_phone,
        created_at,
        confirmed_at,
        ready_at,
        completed_at,
        cancelled_at,
        expired_at
      FROM orders
      WHERE created_at >= $1
        AND created_at < $2
      ORDER BY created_at DESC
      `,
      [from, to]
    )

    const orders = ordersResult.rows
const orderIds = orders.map(order => order.id)

if (orderIds.length > 0) {

  const itemsResult =
    await pool.query(
      `
      SELECT
        order_id,
        menu_item_id,
        item_name AS name,
        quantity AS qty,
        item_price AS price,
        total_price
      FROM order_items
      WHERE order_id = ANY($1::int[])
      `,
      [orderIds]
    )
  
  const itemsByOrder = {}

    for (const item of itemsResult.rows) {

      if (!itemsByOrder[item.order_id]) {

        itemsByOrder[item.order_id] = []
      }

      itemsByOrder[item.order_id].push({
        menu_item_id: item.menu_item_id,
        name: item.name,
        qty: item.qty,
        price: item.price,
        total_price: item.total_price
      })
    }

    for (const order of orders) {

      order.items = itemsByOrder[order.id] || []
    }
    const paymentsResult =
      await pool.query(
        `
        SELECT
          order_id,
          payment_type,
          amount,
          status
        FROM order_payments
        WHERE order_id = ANY($1::int[])
        `,
        [orderIds]
      )

    const paymentsByOrder = {}

    for (const payment of paymentsResult.rows) {

      if (!paymentsByOrder[payment.order_id]) {

        paymentsByOrder[payment.order_id] = []
      }

      paymentsByOrder[payment.order_id].push({
        payment_type: payment.payment_type,
        amount: payment.amount,
        status: payment.status
      })
    }

    for (const order of orders) {

      const payments =
        paymentsByOrder[order.id] || []
    
      order.payments = payments
    }
  }

  res.json(orders)
  } catch (err) {
  
    console.error(err)
  
    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// CUSTOMER ORDER WITH ID
// =========================================
app.get('/customer/order/:id', async (req, res) => {

  try {

    const { id } = req.params

    const customer_uid = req.query.customer_uid

    const result = await pool.query(
      `
      SELECT
        id,
        token_number,
        created_at,
        order_status,
        payment_status
      FROM orders
      WHERE
        id = $1
      AND
        customer_uid = $2
      `,
      [
        id,
        customer_uid
      ]
    )

    if (result.rows.length === 0) {

      return res.status(404).json({
        error: 'Order not found'
      })

    }

    const order = result.rows[0]

    if (order.order_status === 'payment_pending') {

      const ageSeconds = Math.floor(
        (
          Date.now() -
          new Date(order.created_at)
        ) / 1000
      )

      if (ageSeconds >= 300) {

        await pool.query(
          `
          UPDATE orders
          SET
            order_status = 'expired',
            payment_status = 'expired',
            expired_at = NOW()
          WHERE id = $1
          `,
          [order.id]
        )

        order.order_status = 'expired'
        order.payment_status = 'expired'
      }
    }

    res.json(order)

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'Server Error'
    })

  }

})
// =========================================
// CUSTOMER ORDER
// =========================================

app.get('/customer/orders', async (req,res)=>{

  try{

    const customer_uid =
      req.query.customer_uid

    const ordersResult =
      await pool.query(
        `
       SELECT
        id,
        order_number,
        token_number,
        total_amount,
        created_at,
        order_status,
        payment_status
      FROM orders
        WHERE customer_uid = $1
        AND DATE(created_at) = CURRENT_DATE
        ORDER BY created_at DESC
        `,
        [customer_uid]
      )

      const orders = ordersResult.rows
      
    const orderIds =
      orders.map(order => order.id)
    
    if(orderIds.length > 0){
    
      const itemsResult =
        await pool.query(
          `
          SELECT
            order_id,
            item_name AS name,
            quantity AS qty,
            item_price AS price
          FROM order_items
          WHERE order_id = ANY($1::int[])
          `,
          [orderIds]
        )
    
      const itemsByOrder = {}
    
      for(const item of itemsResult.rows){
    
        if(!itemsByOrder[item.order_id]){
    
          itemsByOrder[item.order_id] = []
        }
    
        itemsByOrder[item.order_id].push({
          name:item.name,
          qty:item.qty,
          price:item.price
        })
      }
    
      for(const order of orders){
    
        order.items =
          itemsByOrder[order.id] || []
      }
    }
    
    res.json(orders)
  }catch(err){

    console.error(err)

    res.status(500).json({
      error:'Server Error'
    })
  }
})

// =========================================
// CUSTOMER ORDER RECEIPT
// =========================================

app.get('/customer/order/:id/receipt', async (req,res)=>{
    try{

      const { id } =
        req.params

      const customer_uid =
        req.query.customer_uid

      const orderResult =
        await pool.query(
          `
          SELECT
            id,
            order_number,
            token_number,
            subtotal,
            tax_amount,
            total_amount,
            created_at,
            order_status,
            payment_status
          FROM orders
          WHERE id = $1
          AND customer_uid = $2
          `,
          [
            id,
            customer_uid
          ]
        )

      if(
        orderResult.rows.length === 0
      ){
        return res.status(404).json({
          error:'Order not found'
        })
      }

      const order =
        orderResult.rows[0]

      const itemsResult =
        await pool.query(
          `
          SELECT
            item_name AS name,
            quantity AS qty,
            item_price AS price
          FROM order_items
          WHERE order_id = $1
          `,
          [id]
        )

      order.items = itemsResult.rows
      const paymentResult =
      await pool.query(
        `
        SELECT
          payment_type,
          amount,
          status
        FROM order_payments
        WHERE order_id = $1
        ORDER BY id ASC
        `,
        [id]
      )
    
    order.payments = paymentResult.rows
      res.json(order)

    }catch(err){

      console.error(err)

      res.status(500).json({
        error:'Server Error'
      })
    }
  }
)

// =========================================
// ORDERS PENDING
// =========================================

  app.get('/orders/pending', auth, async (req, res) => {
try {
const ordersResult = await pool.query(
      `
      SELECT *
    FROM orders
    WHERE
    order_source IN ('kiosk', 'staff')
    AND DATE(created_at) = CURRENT_DATE
    AND order_status IN (
      'payment_pending',
      'confirmed',
      'ready'
    )
    ORDER BY created_at DESC
      `
    )
const orders = ordersResult.rows
const orderIds =
  orders.map(order => order.id)

if (orderIds.length > 0) {

  const itemsResult =
    await pool.query(
      `
      SELECT
        order_id,
        item_name AS name,
        quantity AS qty,
        item_price AS price
      FROM order_items
      WHERE order_id = ANY($1::int[])
      `,
      [orderIds]
    )

  const itemsByOrder = {}

  for (const item of itemsResult.rows) {

    if (!itemsByOrder[item.order_id]) {

      itemsByOrder[item.order_id] = []
    }

    itemsByOrder[item.order_id].push({
      name: item.name,
      qty: item.qty,
      price: item.price
    })
  }

  for (const order of orders) {

    order.items =
      itemsByOrder[order.id] || []
  }
}
res.json(orders)
} catch (err) {
console.error(err)

res.status(500).json({
  error: 'failed'
})

}
})

// =========================================
// CREATE PAYMENT
// =========================================
async function createPayment(
  db,
  orderId,
  paymentType,
  amount,
  createdBy = null,
  reference = null,
  status = 'confirmed'
) {

  await db.query(
    `
    INSERT INTO order_payments
    (
      order_id,
      payment_type,
      amount,
      status,
      transaction_reference,
      created_by
    )
    VALUES
    (
      $1,$2,$3,$4,$5,$6
    )
    `,
    [
      orderId,
      paymentType,
      amount,
      status,
      reference,
      createdBy
    ]
  )

  await db.query(
    `
    UPDATE orders
    SET payment_status = $1
    WHERE id = $2
    `,
    [
      status,
      orderId
    ]
  )
}
async function getOrderForSocket(orderId){

  const orderResult =
    await pool.query(
      `
      SELECT *
      FROM orders
      WHERE id = $1
      `,
      [orderId]
    )

  if(orderResult.rows.length === 0){
    return null
  }

  const order =
    orderResult.rows[0]

    const itemsResult =
    await pool.query(
      `
      SELECT
        item_name AS name,
        quantity AS qty,
        item_price AS price
      FROM order_items
      WHERE order_id = $1
      `,
      [orderId]
    )
  
  order.items = itemsResult.rows
  
  const paymentResult =
    await pool.query(
      `
      SELECT
        payment_type,
        amount,
        status
      FROM order_payments
      WHERE order_id = $1
      ORDER BY id ASC
      `,
      [orderId]
    )
  
  order.payments = paymentResult.rows
  
  return order
}

// =========================================
// PAYMENT CONFIRM
// =========================================

  app.post('/orders/:id/confirm-payment', auth, async (req, res) => {

  try {

    const { id } = req.params
    
    const orderResult = await pool.query(
      `
      SELECT
        id,
        created_at,
        order_status,
        payment_status,
        total_amount,
        payment_method
      FROM orders
      WHERE id = $1
      `,
      [id]
    )
    
    if (orderResult.rows.length === 0) {
    
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    
    }
    
    const order = orderResult.rows[0]
if (order.payment_status === 'confirmed') {

  return res.json({
    success: true,
    alreadyConfirmed: true
  })
}

const ageSeconds =
  Math.floor(
    (
      Date.now() -
      new Date(order.created_at)
    ) / 1000
  )

  if(ageSeconds >= 300){

    await pool.query(
      `
      UPDATE orders
      SET
        order_status = 'expired',
        payment_status = 'expired',
        expired_at = NOW()
      WHERE id = $1
      `,
      [id]
    )
  
    return res.status(400).json({
      success:false,
      message:'Order Expired'
    })
  }
      await createPayment(
        pool,
        id,
        order.payment_method,
        order.total_amount,
        req.user?.id,
        null,
        'confirmed'
      )  
        await pool.query(
          `
          UPDATE orders
          SET
            order_status = 'confirmed',
            confirmed_at = NOW()
          WHERE id = $1
          `,
          [id]
        )
    io.to(`order-${id}`)
.emit(
  'order-updated',
  {
    orderId:id,
    status:'confirmed'
  }
)
const updatedOrder =
  await getOrderForSocket(id)

io.to('pos').emit(
  'order-updated',
  {
    order: updatedOrder
  }
)
    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// ORDER CANCEL
// =========================================
app.post('/orders/:id/cancel', auth, async (req, res) => {

try {

const { id } = req.params
await pool.query(
  `
  UPDATE orders
  SET
    order_status = 'cancelled',
    cancelled_at = NOW()
  WHERE id = $1
  `,
  [id]
)
io.to(`order-${id}`)
.emit(
  'order-updated',
  {
    orderId:id,
    status:'cancelled'
  }
)
const updatedOrder =
  await getOrderForSocket(id)

io.to('pos').emit(
  'order-updated',
  {
    order: updatedOrder
  }
)

res.json({
  success: true
})

} catch (err) {
console.error(err)

res.status(500).json({
  error: 'failed'
})

}
})

// =========================================
// ORDER READY
// =========================================

app.post('/orders/:id/ready', auth, async (req, res) => {

  try {

    const { id } = req.params

    await pool.query(
      `
      UPDATE orders
      SET
        order_status = 'ready',
        ready_at = NOW()
      WHERE id = $1
      `,
      [id]
    )
    io.to(`order-${id}`)
.emit(
  'order-updated',
  {
    orderId:id,
    status:'ready'
  }
)
const updatedOrder =
  await getOrderForSocket(id)

io.to('pos').emit(
  'order-updated',
  {
    order: updatedOrder
  }
)


    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// ORDER COMPLETE
// =========================================

app.post('/orders/:id/complete', auth, async (req, res) => {

  try {

    const { id } = req.params

    await pool.query(
      `
      UPDATE orders
      SET
        order_status = 'completed',
        completed_at = NOW()
      WHERE id = $1
      `,
      [id]
    )
io.to(`order-${id}`)
.emit(
  'order-updated',
  {
    orderId:id,
    status:'completed'
  }
)
const updatedOrder =
  await getOrderForSocket(id)

io.to('pos').emit(
  'order-updated',
  {
    order: updatedOrder
  }
)


    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })
  }
})

// =========================================
// SETTING
// =========================================

app.get('/settings', (req, res) => {

  res.json(appSettings)

})


// =========================================
// UPDATE SETTING
// =========================================

app.put('/settings', auth, async (req, res) => {

  try {

    const { key, value } = req.body

    await pool.query(
      `
      UPDATE settings
      SET setting_value = $1
      WHERE setting_key = $2
      `,
      [
        String(value),
        key
      ]
    )
    
    // Reload all settings from DB
    await loadSettings()
    
    io.emit('settings-refresh')
    
    res.json({
      success: true
    })
  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: 'failed'
    })

  }

})

// =========================================
// CREATE ORDER
// =========================================

app.post('/orders', createOrderLimiter, async (req, res) => {
  const client = await pool.connect()

  try {

    await client.query('BEGIN')
    if (
      req.body.source === 'kiosk' &&
      !appSettings.kiosk_ordering_enabled
    ) {
    
      await client.query('ROLLBACK')
    
      return res.status(403).json({
        success: false,
        error: 'Self ordering disabled'
      })
    
    }

  const {
  localId,
  items,
  payments,
  source,
  storeId,
  terminalId,
  userId,
  customer_uid,
  customerName,
  customerPhone,
  notes
} = req.body
if(customer_uid){

  // Expire old unpaid orders first

  await client.query(
    `
    UPDATE orders
    SET
      order_status = 'expired',
      payment_status = 'expired',
      expired_at = NOW()
    WHERE customer_uid = $1
    AND order_status = 'payment_pending'
    AND created_at <
        NOW() - INTERVAL '5 minutes'
    `,
    [customer_uid]
  )

  const pendingResult =
    await client.query(
      `
      SELECT COUNT(*) AS total
      FROM orders
      WHERE customer_uid = $1
      AND order_status = 'payment_pending'
      `,
      [customer_uid]
    )

  const pendingCount =
    Number(
      pendingResult.rows[0].total
    )

  if(pendingCount >= 2){

    await client.query('ROLLBACK')
    return res.status(429).json({
      success:false,
      error:
        'Please complete payment for your existing order first.'
    })
  }
}
    if (!items || items.length === 0) {

      return res.status(400).json({
        error: 'No items provided'
      })
    }

    let subtotal = 0

    let taxAmount = 0

    const calculatedItems = []
    const menuIds =
      items.map(
        item => item.menu_item_id
      )

    const menuResult =
      await client.query(
        `
        SELECT
          id,
          name,
          price,
          tax_percent,
          is_available
        FROM menu_items
        WHERE id = ANY($1::int[])
        `,
        [menuIds]
      )

    const menuMap = {}

    for(const menuItem of menuResult.rows){

      menuMap[menuItem.id] =
        menuItem
    }
    for (const item of items) {
      const menuItem =
        menuMap[item.menu_item_id]

      if (!menuItem) {

        throw new Error(
          'Invalid menu item'
        )
      }
      if (!menuItem.is_available) {

        throw new Error(`${menuItem.name} is unavailable`)
      }

      const qty = Number(item.qty)

      const itemPrice = Number(menuItem.price)

      const itemSubtotal = itemPrice * qty

      const itemTax =
        itemSubtotal *
        (Number(menuItem.tax_percent) / 100)

      const itemTotal =
        itemSubtotal + itemTax

      subtotal += itemSubtotal

      taxAmount += itemTax

      calculatedItems.push({
        menu_item_id: menuItem.id,
        item_name: menuItem.name,
        quantity: qty,
        item_price: itemPrice,
        tax_percent: menuItem.tax_percent,
        total_price: itemTotal
      })
    }

    let customerId = null

if(customer_uid){

  const existingCustomer =
    await client.query(
      `
      SELECT *
      FROM customers
      WHERE customer_uid = $1
      `,
      [customer_uid]
    )

  if(existingCustomer.rows.length > 0){

    customerId =
      existingCustomer.rows[0].id

    await client.query(
      `
      UPDATE customers
      SET last_visit = NOW()
      WHERE id = $1
      `,
      [customerId]
    )

  }else{

    const newCustomer =
      await client.query(
        `
        INSERT INTO customers (
          customer_uid,
          total_visits,
          last_visit
        )
        VALUES (
          $1,
          1,
          NOW()
        )
        RETURNING id
        `,
        [customer_uid]
      )

    customerId =
      newCustomer.rows[0].id
  }
}
    const isKiosk = source === 'kiosk'

    const paymentStatus = isKiosk
      ? 'payment_pending'
      : 'confirmed'

    const orderStatus = isKiosk
      ? 'payment_pending'
      : 'confirmed'

    const orderSource = isKiosk
      ? 'kiosk'
      : 'staff'
    const totalAmount = subtotal + taxAmount
    if (
      !Array.isArray(payments) ||
      payments.length === 0
    ) {
    
      throw new Error(
        'At least one payment required'
      )
    }
    
    const paymentTotal =
      payments.reduce(
        (sum,p) =>
          sum + Number(p.amount),
        0
      )
    
    if (
      Number(paymentTotal.toFixed(2))
      !==
      Number(totalAmount.toFixed(2))
    ) {
    
      throw new Error(
        'Payment total mismatch'
      )
    }

    await client.query(
      `
      INSERT INTO daily_tokens (
        store_id,
        token_date
      )
      VALUES (
        $1,
        CURRENT_DATE
      )
      ON CONFLICT (
        store_id,
        token_date
      )
      DO NOTHING
      `,
      [storeId]
    )

    const tokenResult =
      await client.query(
        `
        UPDATE daily_tokens
        SET last_token = last_token + 1
        WHERE
          store_id = $1
          AND token_date = CURRENT_DATE
        RETURNING last_token
        `,
        [storeId]
      )

      const tokenNumber =
      tokenResult.rows[0].last_token
    
    const orderSeqResult =
      await client.query(`
        SELECT nextval('order_number_seq') AS seq
      `)
    
    const orderNumber =
      `ORD-${String(
        orderSeqResult.rows[0].seq
      ).padStart(6,'0')}`
      const paymentMethod =
  req.body.paymentMethod
    ? req.body.paymentMethod.toLowerCase()
    : payments.length === 1
      ? payments[0].payment_type.toLowerCase()
      : 'mixed'
    const orderResult = await client.query(
      `
      INSERT INTO orders (
        local_id,
        order_number,
        token_number,
        store_id,
        terminal_id,
        user_id,
        subtotal,
        tax_amount,
        total_amount,
        payment_method,
        payment_status,
        order_status,
        order_source,
        customer_name,
        customer_phone,
        notes,
        customer_uid,
        customer_id,
        synced
      )
      VALUES (
        $1,$2,$3,$4,$5,
        $6,$7,$8,$9,$10,
        $11,$12,$13,$14,$15,$16,$17,$18,$19
      )
      ON CONFLICT (local_id)
      DO NOTHING
      RETURNING id, created_at
      `,
      [
        localId,
        orderNumber,
        tokenNumber,
        storeId,
        terminalId,
        userId,

        subtotal,
        taxAmount,
        totalAmount,

        paymentMethod,
        paymentStatus,
        orderStatus,
        orderSource,

        customerName || null,
        customerPhone || null,
        notes || null,
        customer_uid || null,
        customerId,
        true
      ]
    )

    if (orderResult.rows.length === 0) {

  await client.query('ROLLBACK')
  return res.json({
    success: true,
    duplicate: true
  })
}

const orderId =
  orderResult.rows[0].id

const createdAt =
  orderResult.rows[0].created_at
  if (source !== 'kiosk') {

    for (const p of payments) {
    
      await createPayment(
        client,
        orderId,
        p.payment_type.toLowerCase(),
        Number(p.amount),
        userId || null,
        null,
        'confirmed'
      )
  
    }
  
  }

for (const item of calculatedItems) {
      await client.query(
        `
        INSERT INTO order_items (
          order_id,
          menu_item_id,
          item_name,
          quantity,
          item_price,
          tax_percent,
          total_price
        )
        VALUES (
          $1,$2,$3,$4,$5,$6,$7
        )
        `,
        [
          orderId,
          item.menu_item_id,
          item.item_name,
          item.quantity,
          item.item_price,
          item.tax_percent,
          item.total_price
        ]
      )
    }

    await client.query('COMMIT')
    const newOrder =
      await getOrderForSocket(orderId)

    io.to('pos').emit(
      'order-updated',
      {
        order: newOrder
      }
    )
    res.json({
      success: true,
      orderId,
      orderNumber,
      tokenNumber,
      subtotal,
      taxAmount,
      totalAmount,
      createdAt
    })

  } catch (err) {
    await client.query('ROLLBACK')

    console.error(err)

    res.status(500).json({
      error: err.message || 'failed'
    })

  } finally {

    client.release()
  }
})

// =========================================
// GAME DASHBOARD
// =========================================

app.get('/game/dashboard/:uid', async (req, res) => {

  try {

    if (!appSettings.game_enabled) {

      return res.status(403).json({
        success: false,
        error: 'Game disabled'
      })

    }

    const { uid } = req.params

    // Customer Best Score
    const customerResult = await pool.query(
      `
      SELECT
        highest_score
      FROM customers
      WHERE customer_uid = $1
      `,
      [uid]
    )

    // Current Champion
    const championResult = await pool.query(
      `
      SELECT
        name,
        highest_score
      FROM customers
      WHERE highest_score > 0
      ORDER BY highest_score DESC
      LIMIT 1
      `
    )

    res.json({

      success: true,

      bestScore:
        customerResult.rows[0]?.highest_score || 0,

      championName:
        championResult.rows[0]?.name || 'KIOSKKING',

      championScore:
        championResult.rows[0]?.highest_score || 0

    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })

  }

})

app.get('/game/customer/:uid', async (req,res)=>{
  try{
    if (!appSettings.game_enabled) {

      return res.status(403).json({
        error:'Game disabled'
      })
    
    }

    const result = await pool.query(
      `
      SELECT
        customer_uid,
        name,
        phone,
        birth_day,
        birth_month,
        highest_score,
        games_played
      FROM customers
      WHERE customer_uid = $1
      `,
      [req.params.uid]
    )

  const customer = result.rows[0] || null;

  const registered =
    !!customer &&
    !!customer.phone &&
    customer.phone.trim() !== "";

    const response = {
      exists: !!customer,
      registered,
      customer
    };
    
    
    res.json(response);
  }catch(err){

    console.error(err)

    res.status(500).json({
      error:'Server Error'
    })
  }

})
// =========================================
// GAME REGISTER
// =========================================

app.post('/game/register', async (req, res) => {

  try {

    if (!appSettings.game_enabled) {

      return res.status(403).json({
        success: false,
        error: 'Game disabled'
      })

    }

    const {
      customer_uid,
      name,
      phone,
      birthDay,
      birthMonth
    } = req.body

    if (
      !customer_uid ||
      !name ||
      !phone ||
      !birthDay ||
      !birthMonth
    ) {

      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      })

    }

    const customerResult = await pool.query(
      `
      SELECT id
      FROM customers
      WHERE customer_uid = $1
      `,
      [customer_uid]
    )

    if (customerResult.rows.length === 0) {

      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      })

    }

    await pool.query(
      `
      UPDATE customers
      SET
        name = $1,
        phone = $2,
        birth_day = $3,
        birth_month = $4,
        last_visit = NOW()
      WHERE customer_uid = $5
      `,
      [
        name,
        phone,
        birthDay,
        birthMonth,
        customer_uid
      ]
    )

    res.json({
      success: true
    })

  } catch (err) {

    console.error(err)

    if (
      err.code === '23505' &&
      err.constraint === 'customers_phone_unique'
    ) {

      return res.status(400).json({
        success: false,
        error: 'Phone number already registered'
      })

    }

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })

  }

})
// =========================================
// GAME SAVE SCORE
// =========================================

app.post('/game/save', async (req, res) => {

  try {

    if (!appSettings.game_enabled) {

      return res.status(403).json({
        success: false,
        error: 'Game disabled'
      })

    }

    const {
      customer_uid,
      score
    } = req.body

    if (!customer_uid) {

      return res.status(400).json({
        success: false,
        error: 'Missing customer_uid'
      })

    }

    if (score === undefined || score === null) {

      return res.status(400).json({
        success: false,
        error: 'Missing score'
      })

    }

    const existingCustomer = await pool.query(
      `
      SELECT
        customer_uid
      FROM customers
      WHERE customer_uid = $1
      `,
      [customer_uid]
    )

    if (existingCustomer.rows.length === 0) {

      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      })

    }

    await pool.query(
      `
      UPDATE customers
      SET
        games_played = games_played + 1,
        highest_score = GREATEST(highest_score, $1),
        last_visit = NOW()
      WHERE customer_uid = $2
      `,
      [
        score,
        customer_uid
      ]
    )
    
    const leaderboardResult = await pool.query(
      `
      SELECT
        name,
        highest_score
      FROM customers
      WHERE
        highest_score > 0
        AND name IS NOT NULL
      ORDER BY highest_score DESC
      LIMIT 5
      `
    )
    
    res.json({
      success: true,
      customer_uid,
      leaderboard: leaderboardResult.rows
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })

  }

})
// =========================================
// GAME LEADERBOARD
// =========================================

app.get('/game/leaderboard', async (req, res) => {

  try {
    if (!appSettings.game_enabled) {

      return res.status(403).json({
        error:'Game disabled'
      })
    
    }

    const result = await pool.query(`
      SELECT
        name,
        highest_score
      FROM customers
      WHERE highest_score > 0
      ORDER BY highest_score DESC,
      last_visit ASC
      LIMIT 5
    `)
    res.json({
      success: true,
      leaderboard: result.rows
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      success: false,
      error: 'Server Error'
    })
  }
})
io.on('connection',(socket)=>{

  socket.on(
    'join-order',
    ({ orderId })=>{

      socket.join(
        `order-${orderId}`
      )
    }
  )

  socket.on(
    'join-pos',
    ()=>{

      socket.join('pos')
    }
  )

  socket.on(
    'disconnect',
    ()=>{
    }
  )
})

// =========================================
// SERVER
// =========================================

const PORT = process.env.PORT || 4000

async function startServer() {

  await loadSettings()

  await loadMenuCache()

  server.listen(PORT, () => {

    console.log(`Server running on ${PORT}`)

  })

}
startServer()