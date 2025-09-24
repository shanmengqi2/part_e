// GraphQL 测试脚本
const testGraphQL = async () => {
  const baseURL = 'http://localhost:4000'

  // 1. 创建用户
  console.log('1. 创建用户...')
  const createUserMutation = {
    query: `
      mutation {
        createUser(username: "testuser123", favoriteGenre: "science-fiction") {
          username
          favoriteGenre
          id
        }
      }
    `
  }

  try {
    const createResponse = await fetch(baseURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(createUserMutation)
    })

    const createResult = await createResponse.json()
    console.log('创建用户结果:', JSON.stringify(createResult, null, 2))

    // 2. 登录获取 token
    console.log('\n2. 登录获取 token...')
    const loginMutation = {
      query: `
        mutation {
          login(username: "testuser123", password: "secret") {
            value
          }
        }
      `
    }

    const loginResponse = await fetch(baseURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loginMutation)
    })

    const loginResult = await loginResponse.json()
    console.log('登录结果:', JSON.stringify(loginResult, null, 2))

    if (loginResult.data && loginResult.data.login) {
      const token = loginResult.data.login.value

      // 3. 使用 token 查询 me
      console.log('\n3. 查询 me...')
      const meQuery = {
        query: `
          query {
            me {
              username
              favoriteGenre
              id
            }
          }
        `
      }

      const meResponse = await fetch(baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(meQuery)
      })

      const meResult = await meResponse.json()
      console.log('me 查询结果:', JSON.stringify(meResult, null, 2))
    }

  } catch (error) {
    console.error('测试出错:', error)
  }
}

// 如果是 Node.js 环境，需要导入 fetch
if (typeof fetch === 'undefined') {
  const { default: fetch } = await import('node-fetch')
  global.fetch = fetch
}

testGraphQL()