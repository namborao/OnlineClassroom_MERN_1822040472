// Bọc controller async để lỗi tự chuyển sang next(err)
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
