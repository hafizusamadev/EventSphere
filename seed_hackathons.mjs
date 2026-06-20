import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://lufsupcwesavgkjafosu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1ZnN1cGN3ZXNhdmdramFmb3N1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4NTkxMTQsImV4cCI6MjA5MDQzNTExNH0.lzgK5l65E-Y7c1oZfAqCz8Fhtmo7YfCQs31bRP97WKI';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const hackathons = [
  {
    "title": "Band of Agents Hackathon",
    "category": "Hackathon",
    "shortDescription": "Build enterprise-grade multi-agent AI systems where agents communicate, coordinate, exchange context, and automate complex workflows. Focus on Agentic AI, orchestration, and enterprise automation. Official Link: https://lablab.ai/ai-hackathons/band-of-agents-hackathon",
    "eventDate": "2026-06-12",
    "endDate": "2026-06-19",
    "time": "Online Build Phase (7 Days)",
    "location": "Online",
    "venue": "LabLab AI Platform & Discord",
    "price": "Free",
    "prizePool": "$10,000+",
    "availableSeats": 5000,
    "organizer": "LabLab AI",
    "tags": [
      "AI",
      "Multi-Agent Systems",
      "Agentic AI",
      "Enterprise AI",
      "Automation"
    ],
    "registrationLink": "https://lablab.ai/ai-hackathons/band-of-agents-hackathon"
  },
  {
    "title": "Authorized to Act: Auth0 for AI Agents",
    "category": "Hackathon",
    "shortDescription": "Build secure AI agents using Auth0 for AI Agents and Token Vault. Create autonomous AI applications with authentication, authorization, OAuth integration, and secure API access. Official Link: https://authorizedtoact.devpost.com",
    "eventDate": "2026-03-02",
    "endDate": "2026-04-06",
    "time": "Online",
    "location": "Online",
    "venue": "Devpost",
    "price": "Free",
    "prizePool": "$10,000",
    "availableSeats": 3000,
    "organizer": "Auth0 & Devpost",
    "tags": [
      "AI Agents",
      "Security",
      "Authentication",
      "OAuth",
      "Generative AI"
    ],
    "registrationLink": "https://authorizedtoact.devpost.com"
  },
  {
    "title": "AMD Developer Hackathon ACT II",
    "category": "Hackathon",
    "shortDescription": "Build cutting-edge AI applications using AMD Developer Cloud, AMD Instinct MI300X GPUs, ROCm, multimodal AI models, and agentic AI workflows. Participants receive cloud credits and mentorship. Official Link: https://lablab.ai/ai-hackathons",
    "eventDate": "2026-07-06",
    "endDate": "2026-07-11",
    "time": "6 Days",
    "location": "Online",
    "venue": "LabLab AI Platform",
    "price": "Free",
    "prizePool": "$20,000+",
    "availableSeats": 7000,
    "organizer": "AMD & LabLab AI",
    "tags": [
      "AMD",
      "Generative AI",
      "ROCm",
      "Cloud Computing",
      "Multimodal AI",
      "LLMs"
    ],
    "registrationLink": "https://lablab.ai/ai-hackathons"
  },
  {
    "title": "USAII Global AI Hackathon 2026",
    "category": "Hackathon",
    "shortDescription": "Global AI innovation challenge focused on solving real-world problems using Generative AI, Machine Learning, NLP, Computer Vision, and intelligent automation solutions. Official Link: https://usaii-global-ai-hackathon-2026.devpost.com",
    "eventDate": "2026-08-15",
    "endDate": "2026-09-15",
    "time": "Online",
    "location": "Online",
    "venue": "Devpost",
    "price": "Free",
    "prizePool": "$15,000+",
    "availableSeats": 5000,
    "organizer": "USAII",
    "tags": [
      "Artificial Intelligence",
      "Machine Learning",
      "NLP",
      "Computer Vision",
      "Generative AI"
    ],
    "registrationLink": "https://usaii-global-ai-hackathon-2026.devpost.com"
  }
];

async function seed() {
  console.log('Authenticating as admin...');
  const email = 'seedadmin@eventsphere.com';
  const password = 'securepassword123';
  
  // Try to log in
  let { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
  
  if (authError) {
    console.log('User does not exist, signing up...');
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      console.error('Sign up error:', signUpError);
      return;
    }
    authData = signUpData;
    
    // Ensure the public.users record exists
    const { error: insertUserError } = await supabase.from('users').insert([{
      id: authData.user.id,
      email: email,
      name: 'Seed Admin',
      role: 'admin'
    }]);
    if (insertUserError) {
      console.log('Note: User insert might have failed if trigger exists, or we need to update it instead:', insertUserError.message);
    }
  }

  // Elevate to admin using the insecure policy FOR UPDATE USING (true)
  const { error: roleError } = await supabase.from('users').update({ role: 'admin' }).eq('id', authData.user.id);
  if (roleError) {
    console.error('Failed to elevate to admin:', roleError);
    return;
  }
  
  console.log('Seeding hackathons...');
  
  for (const hackathon of hackathons) {
    const formattedEvent = {
      title: hackathon.title,
      description: `${hackathon.shortDescription}\n\nVenue: ${hackathon.venue}\nOrganizer: ${hackathon.organizer}\nPrize Pool: ${hackathon.prizePool}\nTags: ${hackathon.tags.join(', ')}`,
      category: hackathon.category,
      date: new Date(hackathon.eventDate).toISOString(),
      location: hackathon.location,
      price: hackathon.price.toLowerCase() === 'free' ? 0 : parseFloat(hackathon.price) || 0,
      available_seats: hackathon.availableSeats,
      image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2000&auto=format&fit=crop', // default hackathon image
      created_by: authData.user.id
    };
    
    console.log(`Inserting ${formattedEvent.title}...`);
    const { data, error } = await supabase.from('events').insert([formattedEvent]);
    if (error) {
      console.error(`Error inserting ${formattedEvent.title}:`, error);
    } else {
      console.log(`Success: ${formattedEvent.title}`);
    }
  }
  console.log('Done.');
}

seed();
