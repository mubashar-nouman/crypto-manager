// Quick test script to check Supabase connection
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://dxhhaodarwerrfzzgceg.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4aGhhb2RhcndlcnJmenpnY2VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NDcxNTcsImV4cCI6MjA3NDEyMzE1N30.ZbS_CY6ypm398g1co7KyxHCbuhchZMrGZVjhWdbAgFE'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  try {
    console.log('Testing Supabase connection...')
    console.log('URL:', supabaseUrl)
    console.log('Key length:', supabaseKey.length)
    
    // Test auth endpoint
    const { data, error } = await supabase.auth.signUp({
      email: 'test@test.com',
      password: 'testpassword123'
    })
    
    console.log('Sign up test result:', { data, error })
  } catch (err) {
    console.error('Connection test failed:', err)
  }
}

testConnection()
