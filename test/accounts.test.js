import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/user/loginSchema.js';

test('only the account owner can delete a new, hashed account', async (t) => {
  const database = 'zenlight_test_' + randomBytes(10).toString('hex');
  await mongoose.connect('mongodb://127.0.0.1:27017/' + database);
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/login/account';
  const send = (route, body, method = 'POST') => fetch(url + route, {
    method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(body),
  });
  const owner = { username: 'student', password: randomBytes(24).toString('hex') };
  assert.equal((await send('/create', owner)).status, 201);
  const record = await User.collection.findOne({username: owner.username});
  assert.equal(record.password, undefined);
  assert.match(record.passwordHash, /^scrypt-v1:/);
  assert.equal((await send('', owner)).status, 200);
  assert.equal((await send('', {...owner, username: {}})).status, 400);
  const route = '/' + record._id;
  assert.equal((await send(route, {}, 'DELETE')).status, 400);
  assert.equal((await send(route, {...owner, username:'other'}, 'DELETE')).status, 401);
  assert.equal((await send(route, {...owner, password:'invalid'}, 'DELETE')).status, 401);
  assert.equal((await send(route, owner, 'DELETE')).status, 200);
  assert.equal(await User.countDocuments(), 0);
});
