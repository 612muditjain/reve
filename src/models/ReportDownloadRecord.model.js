const mongoose = require('mongoose');

const reportDownloadRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportType: {
      type: String,
      enum: ['kundli', 'vedic'],
      required: true,
      index: true,
    },
    personName: {
      type: String,
      required: true,
      trim: true,
    },
    dateOfBirth: {
      type: String,
      trim: true,
    },
    timeOfBirth: {
      type: String,
      trim: true,
    },
    placeOfBirth: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: 'male',
    },
    planAtDownload: {
      type: String,
      default: 'free',
    },
    source: {
      type: String,
      enum: ['pdf_download', 'saved_chart', 'saved_report', 'api_generation'],
      default: 'pdf_download',
    },
    // Reference to saved chart or vedic report if applicable
    savedReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VedicReport',
    },
    chartId: {
      type: String,
      trim: true,
    },
    downloadedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    // Permanent audit flag: Even if user deletes the chart or report, this stays TRUE
    isOriginalDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    originalDeletedAt: {
      type: Date,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

reportDownloadRecordSchema.index({ userId: 1, reportType: 1 });
reportDownloadRecordSchema.index({ userId: 1, downloadedAt: -1 });

module.exports = mongoose.model('ReportDownloadRecord', reportDownloadRecordSchema);
