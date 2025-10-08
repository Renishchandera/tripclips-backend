// controllers/save.controller.js
const Save = require('../models/Save');
const SaveCollection = require('../models/SaveCollection');
const Video = require('../models/Video');
const Place = require('../models/Place');
const Itinerary = require('../models/Itinerary');

// Helper function to get entity model
const getEntityModel = (entityType) => {
  switch (entityType) {
    case 'Video': return Video;
    case 'Place': return Place;
    case 'Itinerary': return Itinerary;
    default: throw new Error('Invalid entity type');
  }
};

// Helper function to populate entity data
const populateEntityData = async (saves) => {
  const populatedSaves = await Promise.all(
    saves.map(async (save) => {
      const entityModel = getEntityModel(save.entityType);
      const entity = await entityModel.findById(save.entityId).lean();
      
      return {
        ...save.toObject(),
        entity: entity || null
      };
    })
  );

  return populatedSaves;
};

// Create a new collection
exports.createCollection = async (req, res) => {
  try {
    const { name, description, visibility = 'private', coverImage } = req.body;
    const userId = req.user._id;

    // Check if collection with same name exists for user
    const existingCollection = await SaveCollection.findOne({
      user: userId,
      name: name.trim()
    });

    if (existingCollection) {
      return res.status(400).json({
        success: false,
        message: 'You already have a collection with this name'
      });
    }

    const collection = new SaveCollection({
      name: name.trim(),
      description,
      visibility,
      coverImage,
      user: userId
    });

    await collection.save();

    res.status(201).json({
      success: true,
      message: 'Collection created successfully',
      data: collection
    });
  } catch (error) {
    console.error('Create collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create collection',
      error: error.message
    });
  }
};

// Get user's collections
exports.getUserCollections = async (req, res) => {
  try {
    const userId = req.user._id;
    const { includeSaves = 'false' } = req.query;

    let collections = await SaveCollection.find({ user: userId })
      .sort({ createdAt: -1 });

    // If including saves, populate each collection with its saves
    if (includeSaves === 'true') {
      collections = await Promise.all(
        collections.map(async (collection) => {
          const saves = await Save.find({ collection: collection._id })
            .populate('user', 'username avatarUrl')
            .sort({ createdAt: -1 })
            .limit(10); // Limit to recent saves for preview

          const populatedSaves = await populateEntityData(saves);

          return {
            ...collection.toObject(),
            saves: populatedSaves
          };
        })
      );
    }

    res.json({
      success: true,
      data: collections
    });
  } catch (error) {
    console.error('Get collections error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch collections',
      error: error.message
    });
  }
};

// Get specific collection with saves
exports.getCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const userId = req.user._id;

    const collection = await SaveCollection.findOne({
      _id: collectionId,
      user: userId
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      });
    }

    // Get saves for this collection
    const saves = await Save.find({ collection: collectionId })
      .populate('user', 'username avatarUrl')
      .sort({ createdAt: -1 });

    const populatedSaves = await populateEntityData(saves);

    res.json({
      success: true,
      data: {
        ...collection.toObject(),
        saves: populatedSaves
      }
    });
  } catch (error) {
    console.error('Get collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch collection',
      error: error.message
    });
  }
};

// Update collection
exports.updateCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const userId = req.user._id;
    const { name, description, visibility, coverImage } = req.body;

    const collection = await SaveCollection.findOne({
      _id: collectionId,
      user: userId
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      });
    }

    // Check for duplicate name if name is being updated
    if (name && name !== collection.name) {
      const existingCollection = await SaveCollection.findOne({
        user: userId,
        name: name.trim(),
        _id: { $ne: collectionId }
      });

      if (existingCollection) {
        return res.status(400).json({
          success: false,
          message: 'You already have a collection with this name'
        });
      }
      collection.name = name.trim();
    }

    if (description !== undefined) collection.description = description;
    if (visibility !== undefined) collection.visibility = visibility;
    if (coverImage !== undefined) collection.coverImage = coverImage;

    await collection.save();

    res.json({
      success: true,
      message: 'Collection updated successfully',
      data: collection
    });
  } catch (error) {
    console.error('Update collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update collection',
      error: error.message
    });
  }
};

// Delete collection
exports.deleteCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const userId = req.user._id;

    const collection = await SaveCollection.findOne({
      _id: collectionId,
      user: userId
    });

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      });
    }

    // Delete all saves in this collection
    await Save.deleteMany({ collection: collectionId });

    // Delete the collection
    await SaveCollection.findByIdAndDelete(collectionId);

    res.json({
      success: true,
      message: 'Collection and its saves deleted successfully'
    });
  } catch (error) {
    console.error('Delete collection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete collection',
      error: error.message
    });
  }
};

// Save an entity to collection
exports.saveEntity = async (req, res) => {
  try {
    const { entityType, entityId, collectionId, note } = req.body;
    const userId = req.user._id;

    // Validate entity type
    if (!['Video', 'Place', 'Itinerary'].includes(entityType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entity type'
      });
    }

    // Validate entity exists
    const entityModel = getEntityModel(entityType);
    const entity = await entityModel.findById(entityId);
    
    if (!entity) {
      return res.status(404).json({
        success: false,
        message: `${entityType} not found`
      });
    }

    // If no collection specified, use default collection
    let collection;
    if (collectionId) {
      collection = await SaveCollection.findOne({
        _id: collectionId,
        user: userId
      });

      if (!collection) {
        return res.status(404).json({
          success: false,
          message: 'Collection not found'
        });
      }
    } else {
      // Get or create default "Saved" collection
      collection = await SaveCollection.findOne({
        user: userId,
        name: 'Saved'
      });

      if (!collection) {
        collection = new SaveCollection({
          name: 'Saved',
          description: 'Your default collection for saved items',
          visibility: 'private',
          user: userId
        });
        await collection.save();
      }
    }

    // Check if already saved in this collection
    const existingSave = await Save.findOne({
      user: userId,
      entityType,
      entityId,
      collection: collection._id
    });

    if (existingSave) {
      return res.status(400).json({
        success: false,
        message: 'This item is already saved in this collection'
      });
    }

    // Create the save
    const save = new Save({
      user: userId,
      entityType,
      entityId,
      collection: collection._id,
      note: note?.trim()
    });

    await save.save();

    // Update collection saves count
    await SaveCollection.findByIdAndUpdate(
      collection._id,
      { $inc: { savesCount: 1 } }
    );

    // Populate the save with entity data for response
    const populatedSave = {
      ...save.toObject(),
      entity: entity.toObject()
    };

    res.status(201).json({
      success: true,
      message: 'Item saved successfully',
      data: populatedSave
    });
  } catch (error) {
    console.error('Save entity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save item',
      error: error.message
    });
  }
};

// Remove saved entity
exports.unsaveEntity = async (req, res) => {
  try {
    const { saveId } = req.params;
    const userId = req.user._id;

    const save = await Save.findOne({
      _id: saveId,
      user: userId
    });

    if (!save) {
      return res.status(404).json({
        success: false,
        message: 'Saved item not found'
      });
    }

    // Get collection before deleting save
    const collectionId = save.collection;

    // Delete the save
    await Save.findByIdAndDelete(saveId);

    // Update collection saves count
    await SaveCollection.findByIdAndUpdate(
      collectionId,
      { $inc: { savesCount: -1 } }
    );

    res.json({
      success: true,
      message: 'Item removed from collection'
    });
  } catch (error) {
    console.error('Unsave entity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item',
      error: error.message
    });
  }
};

// Update save note
exports.updateSaveNote = async (req, res) => {
  try {
    const { saveId } = req.params;
    const { note } = req.body;
    const userId = req.user._id;

    const save = await Save.findOne({
      _id: saveId,
      user: userId
    });

    if (!save) {
      return res.status(404).json({
        success: false,
        message: 'Saved item not found'
      });
    }

    save.note = note?.trim();
    await save.save();

    res.json({
      success: true,
      message: 'Note updated successfully',
      data: save
    });
  } catch (error) {
    console.error('Update save note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update note',
      error: error.message
    });
  }
};

// Move save to different collection
exports.moveSave = async (req, res) => {
  try {
    const { saveId } = req.params;
    const { targetCollectionId } = req.body;
    const userId = req.user._id;

    // Check if target collection exists and belongs to user
    const targetCollection = await SaveCollection.findOne({
      _id: targetCollectionId,
      user: userId
    });

    if (!targetCollection) {
      return res.status(404).json({
        success: false,
        message: 'Target collection not found'
      });
    }

    const save = await Save.findOne({
      _id: saveId,
      user: userId
    });

    if (!save) {
      return res.status(404).json({
        success: false,
        message: 'Saved item not found'
      });
    }

    // Check if already exists in target collection
    const existingSave = await Save.findOne({
      user: userId,
      entityType: save.entityType,
      entityId: save.entityId,
      collection: targetCollectionId
    });

    if (existingSave) {
      return res.status(400).json({
        success: false,
        message: 'This item is already in the target collection'
      });
    }

    const oldCollectionId = save.collection;

    // Update the save
    save.collection = targetCollectionId;
    await save.save();

    // Update collection counts
    await Promise.all([
      SaveCollection.findByIdAndUpdate(oldCollectionId, { $inc: { savesCount: -1 } }),
      SaveCollection.findByIdAndUpdate(targetCollectionId, { $inc: { savesCount: 1 } })
    ]);

    res.json({
      success: true,
      message: 'Item moved to new collection',
      data: save
    });
  } catch (error) {
    console.error('Move save error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to move item',
      error: error.message
    });
  }
};

// Check if user has saved an entity
exports.checkSavedStatus = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const userId = req.user._id;

    if (!['Video', 'Place', 'Itinerary'].includes(entityType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entity type'
      });
    }

    const saves = await Save.find({
      user: userId,
      entityType,
      entityId
    }).populate('collection', 'name visibility');

    res.json({
      success: true,
      data: {
        isSaved: saves.length > 0,
        saves: saves
      }
    });
  } catch (error) {
    console.error('Check saved status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check saved status',
      error: error.message
    });
  }
};

// Get user's all saves (across all collections)
exports.getAllSaves = async (req, res) => {
  try {
    const userId = req.user._id;
    const { entityType, page = 1, limit = 20 } = req.query;

    const filter = { user: userId };
    if (entityType) {
      filter.entityType = entityType;
    }

    const saves = await Save.find(filter)
      .populate('collection', 'name visibility')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Save.countDocuments(filter);
    const populatedSaves = await populateEntityData(saves);

    res.json({
      success: true,
      data: {
        saves: populatedSaves,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalSaves: total,
          hasNext: (page * limit) < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all saves error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch saves',
      error: error.message
    });
  }
};