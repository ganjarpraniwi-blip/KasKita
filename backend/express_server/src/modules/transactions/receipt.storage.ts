import { Readable } from 'node:stream';
import type { UploadApiResponse } from 'cloudinary';

import { env } from '../../config/env.js';
import cloudinary from '../../config/cloudinary.js';
import { HttpError } from '../../utils/http-error.js';
import type { ReceiptRecord } from './receipt.repository.js';

export class ReceiptStorage {
    async upload(buffer: Buffer): Promise<ReceiptRecord> {
        if (!env.cloudinary) {
            throw new HttpError(503, 'Penyimpanan receipt belum dikonfigurasi.');
        }

        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'kaskita_receipts',
                    resource_type: 'image',
                    allowed_formats: ['jpg', 'png']
        import { Readable } from 'node:stream';
import type { UploadApiResponse } from 'cloudinary';

import { env } from '../../config/env.js';
import cloudinary from '../../config/cloudinary.js';
import { HttpError } from '../../utils/http-error.js';

export interface UploadedReceiptResult {
    fileUrl: string;
    publicId: string;
}

export class ReceiptStorage {
    async upload(buffer: Buffer): Promise<UploadedReceiptResult> {
        if (!env.cloudinary) {
            throw new HttpError(503, 'Penyimpanan receipt belum dikonfigurasi.');
        }

        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'kaskita_receipts',
                    resource_type: 'image',
                    allowed_formats: ['jpg', 'png']
                },
                (error, uploaded) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    if (!uploaded) {
                        reject(new Error('Cloudinary returned an empty upload result.'));
                        return;
                    }

                    resolve(uploaded);
                }
            );

            Readable.from([buffer]).pipe(stream);
        });

        return {
            fileUrl: result.secure_url,
            publicId: result.public_id
        };
    }

    async delete(publicIds: string[]): Promise<void> {
        if (publicIds.length === 0) return;
        if (!env.cloudinary) {
            throw new HttpError(503, 'Penyimpanan receipt belum dikonfigurasi.');
        }

        const result = await cloudinary.api.delete_resources(publicIds, {
            resource_type: 'image'
        });
        const failures = Object.entries(result.deleted ?? {})
            .filter(([, status]) => status !== 'deleted' && status !== 'not found')
            .map(([publicId]) => publicId);

        if (failures.length > 0) {
            throw new Error(`Cloudinary failed to delete receipt assets: ${failures.join(', ')}`);
        }
    }
}

export const receiptStorage = new ReceiptStorage();        },
                (error, uploaded) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    if (!uploaded) {
                        reject(new Error('Cloudinary returned an empty upload result.'));
                        return;
                    }

                    resolve(uploaded);
                }
            );

            Readable.from([buffer]).pipe(stream);
        });

        return {
            fileUrl: result.secure_url,
            publicId: result.public_id
        };
    }

    async delete(publicIds: string[]): Promise<void> {
        if (publicIds.length === 0) return;
        if (!env.cloudinary) {
            throw new HttpError(503, 'Penyimpanan receipt belum dikonfigurasi.');
        }

        const result = await cloudinary.api.delete_resources(publicIds, {
            resource_type: 'image'
        });
        const failures = Object.entries(result.deleted ?? {})
            .filter(([, status]) => status !== 'deleted' && status !== 'not found')
            .map(([publicId]) => publicId);

        if (failures.length > 0) {
            throw new Error(`Cloudinary failed to delete receipt assets: ${failures.join(', ')}`);
        }
    }
}

export const receiptStorage = new ReceiptStorage();
