// Lỗi nghiệp vụ có mã HTTP, được middleware errorHandler chuyển thành JSON
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}
module.exports = AppError;
