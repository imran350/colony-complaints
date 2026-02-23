// Add priority column to complaints table
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./complaints.db');

db.run('ALTER TABLE complaints ADD COLUMN priority TEXT DEFAULT "Medium"', (err) => {
    if (err) {
        if (err.message.includes('duplicate column')) {
            console.log('Priority column already exists');
        } else {
            console.error('Error adding priority column:', err);
        }
    } else {
        console.log('✅ Priority column added successfully');
    }

    // Update existing complaints to have Medium priority
    db.run('UPDATE complaints SET priority = "Medium" WHERE priority IS NULL', (err) => {
        if (err) {
            console.error('Error updating priorities:', err);
        } else {
            console.log('✅ Existing complaints updated with Medium priority');
        }
        db.close();
    });
});
