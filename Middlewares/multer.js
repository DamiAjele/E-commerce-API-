import multer from "multer";

// This allows files to be stored in memory as Buffer objects
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

export default upload;
