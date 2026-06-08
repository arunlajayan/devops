import express from 'express'
import { Pool } from 'pg';
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;


const pool = new Pool({
  user: 'user',          // Match docker-compose
  host: 'db',            // Service name, not localhost
  database: 'mydb',      // Fixed typo: was 'databse'
  password: 'pass',      // Match docker-compose
  port: 5432
})

pool.connect(async(err, client, relase) => {
  if (err) {
    return console.log(err)
  }
  console.log("connect");
  relase();
})

app.get('/', (req, res) => {
  res.json({ message: 'why da!', timestamp: new Date().toISOString() });
});


app.post('/users', async (req, res) => {
  try {
    console.log("hai")
    const { name, email } = req.body
    const queryText = 'INSERT INTO users(name, email) VALUES($1, $2) RETURNING *';
    const values = [name, email];
    const result = await pool.query(queryText, values); 
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
  }
})

app.get('/users', async(req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
  } catch (error) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error occurred while fetching users.' });
  }
})


app.listen(PORT, () => {
  console.log(`server running on ${PORT}`)
})