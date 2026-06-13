import { createClient } from '@supabase/supabase-js'

// 1. A URL deve ser apenas a base do projeto, sem nenhuma barra no final!
const supabaseUrl = 'https://wsrsqmehgyusujmsadwy.supabase.co'

// 2. A chave pública continua exatamente igual
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzcnNxbWVoZ3l1c3VqbXNhZHd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MTgxNTEsImV4cCI6MjA5NjA5NDE1MX0.LMXpBz7VX0pUWn3TWbk0tK8Sko1PL6-K4q7pX52IgIc'

// 3. Criamos a conexão oficial
export const supabase = createClient(supabaseUrl, supabaseAnonKey)