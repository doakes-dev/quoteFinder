import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "sql3.freesqldatabase.com",
    user: "sql3834065",
    password: "HuxKB8QrrS",
    database: "sql3834065",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
    let authorSql = `SELECT authorId, firstName, lastName
                From q_authors
                ORDER BY lastName`;
    let categorySql = `SELECT DISTINCT category
                        FROM q_quotes
                        ORDER BY category`
    const [authors] = await pool.query(authorSql);
    const [categories] = await pool.query(categorySql);
   res.render("index",{"authors":authors,"categories":categories});
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT * FROM q_authors");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.get('/searchByKeyword', async(req, res) => {
    let keyword = req.query.keyword;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results",{"quotes":rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results",{"quotes":rows});
});

app.get("/searchByCategory", async (req, res) => {
    const userCategory = req.query.category;

    const sql = `
        SELECT
            q_quotes.quoteId,
            q_quotes.quote,
            q_quotes.category,
            q_authors.authorId,
            q_authors.firstName,
            q_authors.lastName
        FROM q_quotes
        JOIN q_authors
            ON q_quotes.authorId = q_authors.authorId
        WHERE q_quotes.category = ?
    `;

    const [rows] = await pool.query(sql, [userCategory]);

    res.render("results", {
        quotes: rows
    });
});

app.get('/searchByLikes', async (req, res) => {
    let userLikesMin = req.query.userLikesMin || 0;
    let userLikesMax = req.query.userLikesMax || 1000000;

    const sql = `
        SELECT
            q_quotes.quoteId,
            q_quotes.quote,
            q_quotes.likes,
            q_authors.authorId,
            q_authors.firstName,
            q_authors.lastName
        FROM q_quotes
        JOIN q_authors
            ON q_quotes.authorId = q_authors.authorId
        WHERE q_quotes.likes >= ?
        AND q_quotes.likes <= ?
    `;

    const [rows] = await pool.query(sql, [userLikesMin, userLikesMax]);

    res.render("results", {
        quotes: rows
    });
})

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
                FROM q_authors
                WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
})

app.listen(3000, ()=>{
    console.log("Express server running")
})