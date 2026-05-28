const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const router = require('./routes');
app.use('/api', router);

app.listen(PORT, () => {
  console.log(`mariachi-server running on port ${PORT}`);
});
