import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(request) {
  try {
    console.log('GET /api/files - Starting request');
    // List files/folders by parentId
    const client = await clientPromise;
    console.log('MongoDB client connected successfully');
    const db = client.db('local_file_manager');
    console.log('Database selected: local_file_manager');
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get('parentId') || 'root';
    console.log('Searching for parentId:', parentId);
    const files = await db.collection('files').find({ parentId }).toArray();
    console.log('Found files:', files.length);
    return Response.json(files);
  } catch (err) {
    console.error('GET /api/files error:', err);
    console.error('Error details:', {
      message: err.message,
      stack: err.stack,
      name: err.name
    });
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    // Create file/folder
    const client = await clientPromise;
    const db = client.db('local_file_manager');
    const data = await request.json();
    // data: { name, type, parentId, size, date }
    const result = await db.collection('files').insertOne(data);
    return Response.json({ insertedId: result.insertedId });
  } catch (err) {
    console.error('POST /api/files error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    // Update file/folder (rename or move)
    const client = await clientPromise;
    const db = client.db('local_file_manager');
    const { _id, ...update } = await request.json();
    const result = await db.collection('files').updateOne({ _id: typeof _id === 'string' ? new ObjectId(_id) : _id }, { $set: update });
    return Response.json({ modifiedCount: result.modifiedCount });
  } catch (err) {
    console.error('PUT /api/files error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    // Delete file/folder (and all children if folder)
    const client = await clientPromise;
    const db = client.db('local_file_manager');
    const { _id, type } = await request.json();
    const id = typeof _id === 'string' ? new ObjectId(_id) : _id;
    if (type === 'folder') {
      // Recursively delete all children
      async function deleteChildren(parentId) {
        const children = await db.collection('files').find({ parentId: parentId.toString() }).toArray();
        for (const child of children) {
          if (child.type === 'folder') {
            await deleteChildren(child._id);
          }
          await db.collection('files').deleteOne({ _id: child._id });
        }
      }
      await deleteChildren(_id);
    }
    const result = await db.collection('files').deleteOne({ _id: id });
    return Response.json({ deletedCount: result.deletedCount });
  } catch (err) {
    console.error('DELETE /api/files error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
} 