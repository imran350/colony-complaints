const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'complaints.db');
const db = new sqlite3.Database(dbPath);

// Sample complaints data
const sampleComplaints = [
    {
        date: '2026-02-20',
        resident_name: 'Resident - A-101',
        flat_number: 'A-101',
        contact_number: '0300-1234567',
        trade_type: 'Plumber',
        complaint_description: 'Kitchen sink is leaking badly. Water is dripping continuously and causing floor damage.',
        status: 'Pending',
        assigned_to: 'Ahmed Khan',
        remarks: '',
        created_by: 1
    },
    {
        date: '2026-02-21',
        resident_name: 'Resident - B-205',
        flat_number: 'B-205',
        contact_number: '0321-9876543',
        trade_type: 'Electrician',
        complaint_description: 'Main bedroom light switch not working. Need urgent repair.',
        status: 'In Progress',
        assigned_to: 'Bilal Ahmed',
        remarks: 'Electrician visited, parts ordered',
        created_by: 1
    },
    {
        date: '2026-02-19',
        resident_name: 'Resident - C-302',
        flat_number: 'C-302',
        contact_number: '0333-5554444',
        trade_type: 'Carpenter',
        complaint_description: 'Main door lock is broken. Door is not closing properly.',
        status: 'Completed',
        assigned_to: 'Rashid Carpenter',
        remarks: 'Lock replaced successfully',
        created_by: 1,
        completed_date: '2026-02-21'
    },
    {
        date: '2026-02-22',
        resident_name: 'Resident - D-104',
        flat_number: 'D-104',
        contact_number: '0345-7778888',
        trade_type: 'Painter',
        complaint_description: 'Living room wall paint is peeling off. Need repainting.',
        status: 'Pending',
        assigned_to: '',
        remarks: '',
        created_by: 1
    },
    {
        date: '2026-02-18',
        resident_name: 'Resident - E-201',
        flat_number: 'E-201',
        contact_number: '0300-2223333',
        trade_type: 'Sweeper',
        complaint_description: 'Garbage not collected for 3 days. Bad smell in corridor.',
        status: 'Completed',
        assigned_to: 'Cleaning Staff',
        remarks: 'Garbage collected and area cleaned',
        created_by: 1,
        completed_date: '2026-02-19'
    },
    {
        date: '2026-02-21',
        resident_name: 'Resident - F-305',
        flat_number: 'F-305',
        contact_number: '0321-4445555',
        trade_type: 'Mason',
        complaint_description: 'Bathroom tiles are broken. Water seepage issue.',
        status: 'In Progress',
        assigned_to: 'Karim Mason',
        remarks: 'Work started, will complete tomorrow',
        created_by: 1
    },
    {
        date: '2026-02-22',
        resident_name: 'Resident - G-102',
        flat_number: 'G-102',
        contact_number: '0333-6667777',
        trade_type: 'Gardener',
        complaint_description: 'Garden plants need trimming. Overgrown bushes blocking pathway.',
        status: 'Pending',
        assigned_to: 'Garden Team',
        remarks: '',
        created_by: 1
    },
    {
        date: '2026-02-20',
        resident_name: 'Resident - H-203',
        flat_number: 'H-203',
        contact_number: '0345-8889999',
        trade_type: 'Sewerage',
        complaint_description: 'Bathroom drain is blocked. Water not draining properly.',
        status: 'In Progress',
        assigned_to: 'Sewerage Team',
        remarks: 'Team inspecting the issue',
        created_by: 1
    },
    {
        date: '2026-02-15',
        resident_name: 'Resident - A-205',
        flat_number: 'A-205',
        contact_number: '0300-1112222',
        trade_type: 'Plumber',
        complaint_description: 'Water heater not working. No hot water in bathroom.',
        status: 'Pending',
        assigned_to: 'Ahmed Khan',
        remarks: '',
        created_by: 1
    },
    {
        date: '2026-02-17',
        resident_name: 'Resident - B-101',
        flat_number: 'B-101',
        contact_number: '0321-3334444',
        trade_type: 'Electrician',
        complaint_description: 'Power socket in kitchen is sparking. Safety hazard.',
        status: 'Completed',
        assigned_to: 'Bilal Ahmed',
        remarks: 'Socket replaced, issue resolved',
        created_by: 1,
        completed_date: '2026-02-18'
    },
    {
        date: '2026-02-22',
        resident_name: 'Resident - C-404',
        flat_number: 'C-404',
        contact_number: '0333-5556666',
        trade_type: 'Carpenter',
        complaint_description: 'Kitchen cabinet door hinge broken. Door hanging loose.',
        status: 'Pending',
        assigned_to: '',
        remarks: '',
        created_by: 1
    },
    {
        date: '2026-02-21',
        resident_name: 'Resident - D-302',
        flat_number: 'D-302',
        contact_number: '0345-7778889',
        trade_type: 'Painter',
        complaint_description: 'Ceiling has water stains. Need inspection and painting.',
        status: 'In Progress',
        assigned_to: 'Painting Team',
        remarks: 'Leak fixed, painting scheduled',
        created_by: 1
    }
];

// Insert sample data
console.log('Adding sample complaints...');

const sql = `INSERT INTO complaints (date, resident_name, flat_number, contact_number, trade_type,
             complaint_description, status, assigned_to, remarks, created_by, completed_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

let count = 0;
sampleComplaints.forEach((complaint) => {
    db.run(sql, [
        complaint.date,
        complaint.resident_name,
        complaint.flat_number,
        complaint.contact_number,
        complaint.trade_type,
        complaint.complaint_description,
        complaint.status,
        complaint.assigned_to,
        complaint.remarks,
        complaint.created_by,
        complaint.completed_date || null
    ], (err) => {
        if (err) {
            console.error('Error inserting complaint:', err);
        } else {
            count++;
            console.log(`✓ Added complaint #${count}: ${complaint.flat_number} - ${complaint.trade_type}`);
        }

        if (count === sampleComplaints.length) {
            console.log(`\n✅ Successfully added ${count} sample complaints!`);
            db.close();
        }
    });
});
