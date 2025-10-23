import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, type Post, type User } from './generated-prisma/client.js'
import pg from 'pg'
import { load } from 'ts-dotenv'
import type { PostResponse, ResolverTypeWrapper, UserResponse } from './graphql.generated.js'

const appEnv = load({
    DATABASE_URL: String,
})

const client = new PrismaClient({
    adapter: new PrismaPg(
        new pg.Pool({
            connectionString: appEnv.DATABASE_URL,
        })
    )
})

export const dataService = {
    async getAllUsers(): Promise<ResolverTypeWrapper<UserResponse>[]> {
        const users = await client.user.findMany({
            select: {
                id: true,
                username: true,
            }
        })

        return users.map(u => ({
            ...u,
            __typename: 'UserResponse',
            posts: undefined,
        }))
    },

    async getAllPosts(): Promise<ResolverTypeWrapper<PostResponse>[]> {
        const posts = await client.post.findMany({
            select: {
                id: true,
                title: true,
            }
        })

        return posts.map(postToResponse)
    },

    async getPostsOfUser(id: number): Promise<ResolverTypeWrapper<PostResponse>[]> {
        const posts = await client.user.findUniqueOrThrow({
            where: { id },
        })
        .posts({
            select: {
                id: true,
                title: true,
            }
        })

        return posts.map(postToResponse)
    },

    async getAuthorByPostId(id: number) {
        const post = await client.post.findUniqueOrThrow({
            where: { id },

            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    }
                }
            }
        })

        return userToResponse(post.user)
    }
}

function userToResponse(p: Pick<User, 'id' | 'username'>): ResolverTypeWrapper<UserResponse> {
    return {
        ...p,
        __typename: 'UserResponse',
        posts: undefined,
    }
}

function postToResponse(p: Pick<Post, 'id' | 'title'>): ResolverTypeWrapper<PostResponse> {
    return {
        ...p,
        __typename: 'PostResponse',
        author: undefined,
    }
}
