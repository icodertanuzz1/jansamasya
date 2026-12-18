import mongoose from 'mongoose';

const dataImportLogSchema = new mongoose.Schema(
  {
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    entityType: {
      type: String,
      enum: [
        'STATE',
        'DISTRICT',
        'SUB_DISTRICT',
        'BLOCK',
        'GRAM_PANCHAYAT',
        'VILLAGE',
        'URBAN_LOCAL_BODY',
        'WARD'
      ],
      required: true,
      index: true
    },
    fileName: { type: String, required: true },
    fileFormat: { type: String, enum: ['csv', 'xlsx', 'json'], required: true },
    datasetVersion: { type: String, required: true },
    sourceAttribution: { type: String, default: 'https://lgdirectory.gov.in/' },
    status: {
      type: String,
      enum: ['PREVIEWED', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED', 'REJECTED'],
      required: true
    },
    totalRows: { type: Number, default: 0 },
    insertedCount: { type: Number, default: 0 },
    updatedCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    failedRowsSample: {
      type: [
        {
          rowNumber: Number,
          lgdCode: String,
          reason: String
        }
      ],
      default: []
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default mongoose.model('DataImportLog', dataImportLogSchema);
