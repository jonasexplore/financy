import { createServer } from 'node:http'
import { createYoga } from 'graphql-yoga'
import { createContext } from './context.js'
import { env } from './env.js'
import { schema } from './graphql/schema.js'

const yoga = createYoga({
  schema,
  context: createContext,
  graphqlEndpoint: '/graphql',
  cors: {
    origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(','),
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
  },
})

const server = createServer(yoga)

server.listen(env.PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${env.PORT}/graphql`)
})
