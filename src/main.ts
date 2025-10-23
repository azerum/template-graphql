import { readFileSync } from 'fs'
import type { Resolvers } from './graphql.generated.js'
import path from 'path'
import { dataService } from './dataService.js'
import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'

const typeDefs = readFileSync(
    path.resolve(import.meta.dirname, '../schema.graphql'),
    'utf-8'
)

const resolvers: Resolvers = {
    Query: {
        users: () => dataService.getAllUsers(),
        posts: () => dataService.getAllPosts(),
    },

    UserResponse: {
        posts: async source => {
            const posts = await dataService.getPostsOfUser(source.id)

            return posts.map(p => ({
                ...p,
                author: source,
            }))
        },
    },

    PostResponse: {
        author: async source => {
            return source.author ?? await dataService.getAuthorByPostId(source.id)
        }
    },
}

const server = new ApolloServer({
    typeDefs,
    resolvers,
})

startStandaloneServer(server, {
    listen: {
        port: 8080,
    }
})
