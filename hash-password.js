const bcrypt = require('bcrypt');

const password = process.argv[2];

if (!password) {
  console.error('Por favor, proporciona una contraseña como argumento.');
  console.log('Uso: node hash-password.js <contraseña>');
  process.exit(1);
}

const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error al generar el hash:', err);
    process.exit(1);
  }
  console.log('Contraseña original:', password);
  console.log('Hash generado:', hash);
});
