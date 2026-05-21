const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})
  const passwordHash = await bcrypt.hash('sekret', 10)
  await new User({ username: 'root', name: 'Superuser', passwordHash }).save()
})

test('login succeeds with correct credentials and returns a token', async () => {
  const response = await api
    .post('/api/login')
    .send({ username: 'root', password: 'sekret' })
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.ok(response.body.token, 'token should be returned')
  assert.strictEqual(response.body.username, 'root')
})

test('login fails with 401 on wrong password', async () => {
  await api
    .post('/api/login')
    .send({ username: 'root', password: 'wrong' })
    .expect(401)
})

test('login fails with 401 on unknown username', async () => {
  await api
    .post('/api/login')
    .send({ username: 'nobody', password: 'whatever' })
    .expect(401)
})

after(async () => {
  await mongoose.connection.close()
})
