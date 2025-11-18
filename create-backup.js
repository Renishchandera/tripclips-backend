const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const backupData = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/tripclips');
    
    const backupDir = path.join(__dirname, 'db-backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Get all collections
    const collections = await mongoose.connection.db.collections();
    
    for (let collection of collections) {
      const collectionName = collection.collectionName;
      const data = await collection.find({}).toArray();
      
      // Save as JSON
      fs.writeFileSync(
        path.join(backupDir, `${collectionName}.json`),
        JSON.stringify(data, null, 2)
      );
      
      console.log(`Backed up ${collectionName} with ${data.length} documents`);
    }
    
    console.log('Backup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Backup failed:', error);
    process.exit(1);
  }
};

backupData();