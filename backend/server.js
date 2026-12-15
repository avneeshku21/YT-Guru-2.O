import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import { seedContent } from "./utils/seed.js";

const PREFERRED_PORT = Number(process.env.PORT) || 5000;

/**
 * Attempt to bind Express to `port`.
 * Returns a Promise that resolves with the actual bound port,
 * or rejects if the port is unavailable and no fallback is set.
 *
 * @param {number} port        Port to try first.
 * @param {number} [fallback]  Fallback port when `port` is in use.
 */
function listenOn(port, fallback) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => resolve(port))

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        server.close()   // release the half-open handle

        if (fallback) {
          console.warn(
            `\n⚠  Port ${port} is already in use – trying fallback port ${fallback}…\n`
          )
          listenOn(fallback, null).then(resolve).catch(reject)
        } else {
          reject(
            Object.assign(
              new Error(
                `Port ${port} is already in use and no fallback is available.\n` +
                `  → Run: netstat -ano | findstr :${port}   to find the process.\n` +
                `  → Or set a different PORT in backend/.env and restart.`
              ),
              { code: "EADDRINUSE", port }
            )
          )
        }
      } else {
        reject(err)
      }
    })
  })
}

const startServer = async () => {
  try {
    await connectDB()
    await seedContent()   // seed categories + approved channels once

    const port = await listenOn(PREFERRED_PORT, PREFERRED_PORT + 1)

    console.log(`\n✓ Server running at: http://localhost:${port}`)
    console.log(`✓ Environment: ${process.env.NODE_ENV || "development"}`)
    console.log(
      `✓ YouTube API: ${
        process.env.YOUTUBE_API_KEY ? "configured" : "⚠ NOT SET – add YOUTUBE_API_KEY to .env"
      }`
    )

    if (port !== PREFERRED_PORT) {
      console.warn(
        `\n⚠  Running on fallback port ${port} instead of ${PREFERRED_PORT}.` +
        `\n   Update VITE_API_URL=http://localhost:${port} in frontend/.env` +
        `\n   and restart the Vite dev server for the frontend to connect.\n`
      )
    } else {
      console.log()
    }
  } catch (error) {
    console.error(`\n✗ Failed to start server: ${error.message}`)
    process.exit(1)
  }
}

startServer()
