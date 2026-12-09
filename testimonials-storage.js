/* =============================================
   ML CONSULTING — testimonials-storage.js
   Persistencia y gestión de testimonios
   (Soporte dual: Supabase + Fallback local JSON)
============================================= */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'ml-consulting-data')
  : path.join(__dirname, 'data');
const TESTIMONIALS_FILE = path.join(DATA_DIR, 'testimonials.json');

// Inicializar Supabase si las credenciales están presentes
let supabaseAdmin = null;
try {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && supabaseSecretKey) {
    const { createClient } = require('@supabase/supabase-js');
    supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
  }
} catch (err) {
  // Ignorar y usar fallback a archivo local
}

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    return true;
  } catch (e) {
    return false;
  }
}

const DEFAULT_TESTIMONIALS = [
  {
    id: "e41bedd1-b17b-4bac-a079-c4cc08d997cb",
    name: "Mariana Montiel",
    service: "Reseña de Google",
    content: "Profesionales, amables, este equipo siempre ha estado dispuesto ayudarme y asesorarme con mis impuestos y mis procesos migratorios. ¡Excelente servicio!",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_09d0173d3883c2813a00",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2026-07-11T23:05:39.383Z"
  },
  {
    id: "950a739f-7b49-47e2-bfe4-0a26bcd1db34",
    name: "Aaron Ricon",
    service: "Reseña de Google",
    content: "Excelente atención y servicio. Llevo 10 años haciendo mis taxes con María y siempre al día. Recomendado totalmente.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_41b46d0a33ec6bf14704",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2026-07-11T23:05:38.383Z"
  },
  {
    id: "979f9215-f046-4557-900b-fca6916522bf",
    name: "Nikolas Loukidis",
    service: "Reseña de Google",
    content: "Excelente atención, información correcta, procesos reales cumplidos, Profesionales y Expertos en todos los servicios ofrecidos, ML Consulting Services son los mejores.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_89e06e0222da0af1b1db",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2026-07-11T23:05:37.383Z"
  },
  {
    id: "04bab6d0-0f91-417a-82c2-166efc385ede",
    name: "Elena Loukidis",
    service: "Reseña de Google",
    content: "Excelente servicio, alta eficiencia y capacidad de resolución, ayuda inmediata, demasiado satisfecha.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_3d708d30e30e2676dd7c",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2026-07-11T23:05:36.383Z"
  },
  {
    id: "4d125058-9352-4100-b364-c01c18dd3057",
    name: "Daniela Laverde Gomez",
    service: "Reseña de Google",
    content: "Amo su servicio, son las únicas personas con las que me he entendido, siempre tienen paciencia. ¡Gracias!",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_ad72c69759fdbacd7bff",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2026-04-12T23:05:35.383Z"
  },
  {
    id: "fd5d236a-bb99-4a71-b6b7-5b67ada1086a",
    name: "Ana Isabel Gonzalez",
    service: "Reseña de Google",
    content: "Excelente servicio, muy profesionales y la amabilidad y comprensión que un trámite migratorio puede exigir, realmente te llevan de la mano. Hice mis taxes con ellos también y la asesoría fue estupenda. ¡Gracias por todo! Recomendados.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_f12cd640cf5fe4d4b22a",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2024-12-18T23:05:34.383Z"
  },
  {
    id: "83d330c4-bec8-4aa2-a6d4-d461083cfef2",
    name: "Gustavo Cova",
    service: "Reseña de Google",
    content: "Excelente servicio, siempre pendiente de los reembolsos cuando hacemos taxes. Este es mi tercer año y estoy súper contento con su trabajo y no solo en taxes, en seguros y formas de inmigración. Gracias mil por la atención con sus clientes, recomendado 100%.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_ad453ca5f2a4d46b8df8",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2024-12-18T23:05:33.383Z"
  },
  {
    id: "79d643d9-7c6a-4a83-9728-2f13f5bace85",
    name: "Eiriana Coronado",
    service: "Reseña de Google",
    content: "Excelente servicio al cliente, 100% recomendado, mi declaración de impuestos sin ningún problema siempre a tiempo y con mucho profesionalismo.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_8acd68a3a36efb62c71a",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2024-12-18T23:05:32.383Z"
  },
  {
    id: "270a55cf-16ca-4d27-866f-15389106487c",
    name: "Karla Valles",
    service: "Reseña de Google",
    content: "Excelente servicio, encantada con la atención, muy amables todas trabajadoras. Dios las bendiga siempre, nos vemos el año que viene para mi próxima declaración.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_cad131718a72701b276a",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2024-12-18T23:05:31.383Z"
  },
  {
    id: "e5caafaa-5e8e-4b11-943c-4e22b205b9da",
    name: "Enyer Reverol",
    service: "Reseña de Google",
    content: "Excelente servicio, vivo en Orlando Florida y ML Consulting son los encargados de mis declaraciones de taxes y seguro de salud. Los recomiendo, son los mejores, gracias por tanta atención y seguimiento.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_8bbebeafa09133adb74a",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2024-12-18T23:05:30.383Z"
  },
  {
    id: "de5e0716-ee2d-4ebf-be28-55ead84b3c4a",
    name: "Laura Rincón Realtor",
    service: "Reseña de Google",
    content: "ML Consulting Services brinda un excelente servicio de preparación de impuestos, seguros médicos, formas de migración y mucho más. ¡Con mucho profesionalismo! Gracias por siempre ser tan atenta con tus clientes.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_5f6c52770d95b8a0ab29",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2023-12-24T23:05:29.383Z"
  },
  {
    id: "afa4dca3-016f-4954-90d2-34214b8bc77b",
    name: "Erick Romero",
    service: "Reseña de Google",
    content: "Excelente servicio, el trato es muy profesional. María sabe muy bien lo que hace y cómo ayudarte, ¡toda duda que tengas ella te la aclara! ¡La recomiendo!",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_4025e682f1632070836d",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2023-12-24T23:05:28.383Z"
  },
  {
    id: "57209ad4-1a9e-4332-9dcf-509e34dc265f",
    name: "Daniel Prieto",
    service: "Reseña de Google",
    content: "Excelente servicio. Siempre tuve seguimiento de mis taxes. Mantuvieron comunicación conmigo y despejaron todas mis dudas. Es mi segundo año con ellos y seguiré siendo su cliente. También realicé mi proceso de TPS con ellos y fue muy rápido. Recomendados 100%.",
    rating: 5,
    status: "approved",
    featured: true,
    source: "google",
    externalId: "google_5849cee3b09b0245f8fb",
    authorUrl: "https://share.google/4KZn5J8nzcc12GV5r",
    createdAt: "2022-12-29T23:05:27.383Z"
  }
];

function readLocalTestimonials() {
  try {
    ensureDataDir();
    if (!fs.existsSync(TESTIMONIALS_FILE)) {
      writeLocalTestimonials(DEFAULT_TESTIMONIALS);
      return DEFAULT_TESTIMONIALS;
    }
    const data = JSON.parse(fs.readFileSync(TESTIMONIALS_FILE, 'utf8'));
    return Array.isArray(data) ? data : DEFAULT_TESTIMONIALS;
  } catch (e) {
    return DEFAULT_TESTIMONIALS;
  }
}

function writeLocalTestimonials(items) {
  try {
    if (!ensureDataDir()) return;
    const tmp = TESTIMONIALS_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(items, null, 2), 'utf8');
    fs.renameSync(tmp, TESTIMONIALS_FILE);
  } catch (e) {
    // Ignorar en entornos read-only
  }
}

function mapTestimonialRow(item) {
  return {
    id: item.id,
    name: item.name,
    service: item.service,
    content: item.content,
    rating: item.rating || 5,
    status: item.status,
    featured: item.featured ?? true,
    source: item.source || 'website',
    externalId: item.external_id || item.externalId || null,
    authorPhotoUrl: item.author_photo_url || item.authorPhotoUrl || null,
    authorUrl: item.author_url || item.authorUrl || null,
    createdAt: item.created_at || item.createdAt
  };
}

// Obtener solo testimonios aprobados (para el portal público)
async function getApprovedTestimonials() {
  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('testimonials')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(mapTestimonialRow);
      }
    } catch (e) {
      // Usar fallback
    }
  }

  const all = readLocalTestimonials();
  return all.filter(t => t.status === 'approved').map(mapTestimonialRow);
}

// Obtener todos los testimonios (para el panel de administración)
async function getAllTestimonials() {
  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(mapTestimonialRow);
      }
    } catch (e) {
      // Usar fallback
    }
  }

  return readLocalTestimonials().map(mapTestimonialRow);
}

// Crear testimonio (inicialmente 'pending' por defecto)
async function createTestimonial({
  name,
  service,
  content,
  rating = 5,
  status = 'pending',
  featured = false,
  source = 'website',
  externalId = null,
  authorPhotoUrl = null,
  authorUrl = null
}) {
  const cleanName = String(name || '').trim();
  const cleanService = String(service || '').trim();
  const cleanContent = String(content || '').trim();
  const numRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));

  if (!cleanName || !cleanService || !cleanContent) {
    throw new Error('Todos los campos son obligatorios.');
  }

  const id = crypto.randomUUID ? crypto.randomUUID() : ('t_' + Date.now());
  const now = new Date().toISOString();

  const newRecord = {
    id,
    name: cleanName,
    service: cleanService,
    content: cleanContent,
    rating: numRating,
    status: status || 'pending',
    featured: !!featured,
    source: source || 'website',
    externalId: externalId || null,
    authorPhotoUrl: authorPhotoUrl || null,
    authorUrl: authorUrl || null,
    createdAt: now
  };

  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('testimonials')
        .insert([{
          id,
          name: cleanName,
          service: cleanService,
          content: cleanContent,
          rating: numRating,
          status: newRecord.status,
          featured: newRecord.featured,
          source: newRecord.source,
          external_id: newRecord.externalId,
          author_photo_url: newRecord.authorPhotoUrl,
          author_url: newRecord.authorUrl,
          created_at: now
        }])
        .select()
        .single();
      if (!error && data) {
        // También guardar en local para redundancia
        const local = readLocalTestimonials();
        local.unshift(newRecord);
        writeLocalTestimonials(local);
        return newRecord;
      }
    } catch (e) {
      // Continuar con local
    }
  }

  const local = readLocalTestimonials();
  local.unshift(newRecord);
  writeLocalTestimonials(local);
  return newRecord;
}

// Actualizar estado del testimonio (aprobar, rechazar, cambiar featured)
async function updateTestimonial(id, updates) {
  if (supabaseAdmin) {
    try {
      const payload = {};
      if (updates.status !== undefined) payload.status = updates.status;
      if (updates.featured !== undefined) payload.featured = updates.featured;
      if (updates.content !== undefined) payload.content = updates.content;
      if (updates.rating !== undefined) payload.rating = updates.rating;

      const { data, error } = await supabaseAdmin
        .from('testimonials')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        // Actualizar copia local
        const local = readLocalTestimonials();
        const idx = local.findIndex(t => t.id === id);
        if (idx !== -1) {
          local[idx] = { ...local[idx], ...updates };
          writeLocalTestimonials(local);
        }
        return data;
      }
    } catch (e) {
      // Continuar con local
    }
  }

  const local = readLocalTestimonials();
  const idx = local.findIndex(t => t.id === id);
  if (idx === -1) {
    throw new Error('Testimonio no encontrado.');
  }

  local[idx] = { ...local[idx], ...updates };
  writeLocalTestimonials(local);
  return local[idx];
}

// Eliminar testimonio
async function deleteTestimonial(id) {
  if (supabaseAdmin) {
    try {
      await supabaseAdmin.from('testimonials').delete().eq('id', id);
    } catch (e) {
      // Continuar con local
    }
  }

  const local = readLocalTestimonials();
  const filtered = local.filter(t => t.id !== id);
  writeLocalTestimonials(filtered);
  return true;
}

// Sincronizar reseñas importadas desde Google sin duplicar por externalId
async function upsertGoogleTestimonials(reviews = []) {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return { added: 0, updated: 0, total: 0 };
  }

  let added = 0;
  let updated = 0;
  const local = readLocalTestimonials();

  for (const r of reviews) {
    if (!r || !r.externalId || !r.content) continue;

    let handledInSupabase = false;
    if (supabaseAdmin) {
      try {
        const { data: existing } = await supabaseAdmin
          .from('testimonials')
          .select('id')
          .eq('external_id', r.externalId)
          .maybeSingle();

        if (existing && existing.id) {
          const { error: updErr } = await supabaseAdmin
            .from('testimonials')
            .update({
              name: r.name,
              content: r.content,
              rating: r.rating,
              author_photo_url: r.authorPhotoUrl || null,
              author_url: r.authorUrl || null,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id);
          if (!updErr) {
            updated++;
            handledInSupabase = true;
          }
        } else {
          const newId = crypto.randomUUID ? crypto.randomUUID() : ('g_' + Date.now());
          const { error: insErr } = await supabaseAdmin
            .from('testimonials')
            .insert([{
              id: newId,
              name: r.name,
              service: r.service || 'Reseña de Google',
              content: r.content,
              rating: r.rating || 5,
              status: 'approved',
              featured: true,
              source: 'google',
              external_id: r.externalId,
              author_photo_url: r.authorPhotoUrl || null,
              author_url: r.authorUrl || null,
              created_at: r.createdAt || new Date().toISOString()
            }]);
          if (!insErr) {
            added++;
            handledInSupabase = true;
          }
        }
      } catch (e) {
        // Si falla Supabase, continuar con fallback local
      }
    }

    const localIdx = local.findIndex(item => item.externalId === r.externalId);
    if (localIdx !== -1) {
      local[localIdx] = {
        ...local[localIdx],
        name: r.name,
        content: r.content,
        rating: r.rating,
        authorPhotoUrl: r.authorPhotoUrl || null,
        authorUrl: r.authorUrl || null
      };
      if (!handledInSupabase) updated++;
    } else {
      local.unshift({
        id: crypto.randomUUID ? crypto.randomUUID() : ('g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
        name: r.name,
        service: r.service || 'Reseña de Google',
        content: r.content,
        rating: r.rating || 5,
        status: 'approved',
        featured: true,
        source: 'google',
        externalId: r.externalId,
        authorPhotoUrl: r.authorPhotoUrl || null,
        authorUrl: r.authorUrl || null,
        createdAt: r.createdAt || new Date().toISOString()
      });
      if (!handledInSupabase) added++;
    }
  }

  writeLocalTestimonials(local);
  return { added, updated, total: reviews.length };
}

module.exports = {
  getApprovedTestimonials,
  getAllTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  upsertGoogleTestimonials
};
