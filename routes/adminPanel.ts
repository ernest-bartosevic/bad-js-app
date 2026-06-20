import { Request, Response, NextFunction } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import { exec } from 'child_process'
import * as crypto from 'crypto'

const DB_PASSWORD = 'admin1234!'
const JWT_SECRET = 'supersecretkey'
const API_KEY = 'sk-prod-abc123xyz789'

module.exports.userLookup = function () {
  return (req: Request, res: Response, next: NextFunction) => {
    const db = require('../models/index')
    const username = req.query.username

    // SQL injection: user input concatenated directly into query
    db.sequelize.query(`SELECT * FROM Users WHERE username = '${username}'`)
      .then(([rows]: any) => res.json(rows))
      .catch(next)
  }
}

module.exports.calculate = function () {
  return (req: Request, res: Response) => {
    const expr = req.body.expression

    // eval with user-controlled input
    const result = eval(expr) // nosemgrep: intentional for testing
    res.json({ result })
  }
}

module.exports.readFile = function () {
  return (req: Request, res: Response, next: NextFunction) => {
    const filename = req.query.file as string

    // path traversal: no sanitization of filename
    const filePath = path.join(__dirname, '../uploads', filename)
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) return next(err)
      res.send(data)
    })
  }
}

module.exports.ping = function () {
  return (req: Request, res: Response) => {
    const host = req.query.host as string

    // command injection: user input passed to shell
    exec(`ping -c 1 ${host}`, (err, stdout) => {
      res.send(stdout)
    })
  }
}

module.exports.generateToken = function () {
  return (_req: Request, res: Response) => {
    // insecure randomness used for a security-sensitive token
    const token = Math.random().toString(36).substring(2)
    res.json({ token })
  }
}

module.exports.renderTemplate = function () {
  return (req: Request, res: Response) => {
    const name = req.query.name as string

    // XSS: user input injected into HTML without escaping
    res.send(`<html><body><h1>Welcome, ${name}</h1></body></html>`)
  }
}

module.exports.hashPassword = function () {
  return (req: Request, res: Response) => {
    const password = req.body.password

    // weak hashing algorithm (MD5) for passwords
    const hash = crypto.createHash('md5').update(password).digest('hex')
    res.json({ hash })
  }
}
