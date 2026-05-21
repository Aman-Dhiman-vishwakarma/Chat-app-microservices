import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed.') as any, false);
  }
};

const limits = {
  fileSize: 5 * 1024 * 1024, // 5MB limit
};

export const upload = multer({
  storage,
  fileFilter,
  limits,
});

export const singleImageUpload = upload.single('image');
export const multipleImageUpload = upload.array('images', 10);