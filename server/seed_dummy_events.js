const pool = require('./config/db');

async function seedEvents() {
  try {
    const events = [
      {
        name: 'TechFest 2025',
        department: 'CSE',
        date: '2025-08-15',
        time: '10:00:00',
        venue: 'Main Auditorium Block A',
        price: '150.00',
        total: 100,
        available: 42,
        desc: 'A premium technical festival spanning multiple domains including hackathons and coding challenges.'
      },
      {
        name: 'Science Symposium',
        department: 'Physics',
        date: '2025-09-22',
        time: '14:00:00',
        venue: 'Seminar Hall B',
        price: '100.00',
        total: 60,
        available: 8,
        desc: 'A symposium discussing the latest advancements in quantum mechanics and astrophysics.'
      },
      {
        name: 'Management Conclave',
        department: 'MBA',
        date: '2025-10-05',
        time: '09:00:00',
        venue: 'Conference Room 1',
        price: '200.00',
        total: 50,
        available: 50,
        desc: 'A premier management conclave featuring panel discussions with industry leaders and case study competitions.'
      }
    ];

    for (let e of events) {
      await pool.query(
        "INSERT INTO events (name, department, date, time, venue, price, total_tickets, available_tickets, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [e.name, e.department, e.date, e.time, e.venue, e.price, e.total, e.available, e.desc]
      );
    }
    
    console.log("Successfully inserted 3 dummy events into the database!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding events:", error);
    process.exit(1);
  }
}

seedEvents();
