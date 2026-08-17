const { Client } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function main() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });
    
    await client.connect();
    
    const email = 'admin@academy.local';
    const phone = '01550613063';
    const password = await bcrypt.hash('admin123', 10);
    const id = '11111111-1111-1111-1111-111111111111';

    try {
        await client.query('ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "nationality" TEXT;');
        console.log('Checked / Added nationality column to "User" table.');

        const res = await client.query('SELECT id FROM "User" WHERE email = $1', [email]);
        if (res.rows.length === 0) {
            await client.query(
                'INSERT INTO "User" (id, name, email, phone, password, role, "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, NOW())',
                [id, 'Super Admin', email, phone, password, 'SUPER_ADMIN']
            );
            console.log('Created new super admin (admin@academy.local : admin123)');
        } else {
            await client.query(
                'UPDATE "User" SET role = $1, password = $2 WHERE email = $3',
                ['SUPER_ADMIN', password, email]
            );
            console.log('Updated existing admin@academy.local to password: admin123');
        }
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

main();
