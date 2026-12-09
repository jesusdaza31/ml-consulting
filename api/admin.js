const handleDashboard = require('./admin/dashboard');
const handleUsers = require('./admin/users');
const handleUserById = require('./admin/users/[id]');
const handlePresignDocument = require('./admin/documents/presign');
const handleConfirmDocument = require('./admin/documents/confirm');
const handleVideosIndex = require('./admin/videos/index');
const handlePresignVideo = require('./admin/videos/presign');
const handleConfirmVideo = require('./admin/videos/confirm');
const handleVideoDelete = require('./admin/videos/[id]');
const handleImagesIndex = require('./admin/images/index');
const handlePresignImage = require('./admin/images/presign');
const handleConfirmImage = require('./admin/images/confirm');
const handleImageDelete = require('./admin/images/[id]');
const handleFilesIndex = require('./admin/files/index');
const handlePresignFile = require('./admin/files/presign');
const handleConfirmFile = require('./admin/files/confirm');
const handleFileDelete = require('./admin/files/[id]');
const handleCoursesIndex = require('./admin/courses/index');
const handleCourseById = require('./admin/courses/[id]');
const handleInscribir = require('./admin/courses/[id]/inscribir');
const handleAprobar = require('./admin/courses/[id]/aprobar');
const handleRechazar = require('./admin/courses/[id]/rechazar');
const handleProgreso = require('./admin/courses/[id]/progreso');
const handleCourseUpload = require('./admin/courses/[id]/upload');
const handleContenidoCreate = require('./admin/courses/[id]/contenido/index');
const handleContenidoById = require('./admin/courses/[id]/contenido/[contenidoId]');
const handleContenidoLayout = require('./admin/courses/[id]/contenido/[contenidoId]/layout');
const handleContenidoFile = require('./admin/contenido/[id]/file');
const handleTestimonialsIndex = require('./admin/testimonials/index');
const handleTestimonialsById = require('./admin/testimonials/[id]');
const handleTestimonialsSyncGoogle = require('./admin/testimonials/sync-google');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace('/api/admin', '') || '/';

  // Ensure query params from URL are preserved (token, etc.)
  req.query = req.query || {};
  url.searchParams.forEach((value, key) => {
    if (!(key in req.query)) req.query[key] = value;
  });

  // Dashboard
  if (path === '/dashboard') return handleDashboard(req, res);

  // Users
  if (path === '/users') return handleUsers(req, res);
  if (path.match(/^\/users\/[^/]+$/)) {
    req.query = req.query || {};
    req.query.id = path.split('/')[2];
    return handleUserById(req, res);
  }

  // Documents
  if (path === '/documents/presign') return handlePresignDocument(req, res);
  if (path === '/documents/confirm') return handleConfirmDocument(req, res);

  // Videos
  if (path === '/videos') return handleVideosIndex(req, res);
  if (path === '/videos/presign') return handlePresignVideo(req, res);
  if (path === '/videos/confirm') return handleConfirmVideo(req, res);
  if (path.match(/^\/videos\/[^/]+$/)) {
    req.query = req.query || {};
    req.query.id = path.split('/')[2];
    return handleVideoDelete(req, res);
  }

  // Images
  if (path === '/images') return handleImagesIndex(req, res);
  if (path === '/images/presign') return handlePresignImage(req, res);
  if (path === '/images/confirm') return handleConfirmImage(req, res);
  if (path.match(/^\/images\/[^/]+$/)) {
    req.query = req.query || {};
    req.query.id = path.split('/')[2];
    return handleImageDelete(req, res);
  }

  // Files
  if (path === '/files') return handleFilesIndex(req, res);
  if (path === '/files/presign') return handlePresignFile(req, res);
  if (path === '/files/confirm') return handleConfirmFile(req, res);
  if (path.match(/^\/files\/[^/]+$/)) {
    req.query = req.query || {};
    req.query.id = path.split('/')[2];
    return handleFileDelete(req, res);
  }

  // Courses
  if (path === '/courses') return handleCoursesIndex(req, res);
  if (path === '/courses/create') return handleCourseById(req, res);

  // Course actions with ID — inject IDs into req.query so handlers work
  let m;
  if ((m = path.match(/^\/courses\/([^/]+)$/)) && path !== '/courses/create') {
    req.query = req.query || {};
    req.query.id = m[1];
    return handleCourseById(req, res);
  }
  if ((m = path.match(/^\/courses\/([^/]+)\/(inscribir|aprobar|rechazar|progreso|upload)$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    const action = m[2];
    if (action === 'inscribir') return handleInscribir(req, res);
    if (action === 'aprobar') return handleAprobar(req, res);
    if (action === 'rechazar') return handleRechazar(req, res);
    if (action === 'progreso') return handleProgreso(req, res);
    if (action === 'upload') return handleCourseUpload(req, res);
  }

  // Contenido
  if ((m = path.match(/^\/courses\/([^/]+)\/contenido$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    return handleContenidoCreate(req, res);
  }
  if ((m = path.match(/^\/courses\/([^/]+)\/contenido\/([^/]+)\/layout$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    req.query.contenidoId = m[2];
    return handleContenidoLayout(req, res);
  }
  if ((m = path.match(/^\/courses\/([^/]+)\/contenido\/([^/]+)$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    req.query.contenidoId = m[2];
    return handleContenidoById(req, res);
  }

  // Contenido file preview
  if ((m = path.match(/^\/contenido\/([^/]+)\/file$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    return handleContenidoFile(req, res);
  }

  // Testimonials
  if (path === '/testimonials') return handleTestimonialsIndex(req, res);
  if (path === '/testimonials/sync-google') return handleTestimonialsSyncGoogle(req, res);
  if ((m = path.match(/^\/testimonials\/([^/]+)$/))) {
    req.query = req.query || {};
    req.query.id = m[1];
    return handleTestimonialsById(req, res);
  }

  res.status(404).json({ error: 'Not found' });
};
