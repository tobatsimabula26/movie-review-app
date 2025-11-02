// server/controllers/reviewController.js
const { collection, getDocs, addDoc, doc, deleteDoc, updateDoc, getDoc } = require('firebase/firestore');
const db = require('../config/db');

const reviewCollection = collection(db, 'reviews');

// GET /api/reviews - Read all reviews (anyone can read)
exports.getAllReviews = async (req, res) => {
  try {
    const snapshot = await getDocs(reviewCollection);
    const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /api/reviews - Create a new review
exports.addReview = async (req, res) => {
  try {
    const { movieTitle, rating, comment, reviewer } = req.body;
    if (!movieTitle || !rating || !comment || !reviewer) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const docRef = await addDoc(reviewCollection, {
      movieTitle,
      rating: Number(rating),
      comment,
      reviewer,
      createdAt: new Date()
    });

    res.status(201).json({
      id: docRef.id,
      movieTitle,
      rating,
      comment,
      reviewer
    });
  } catch (err) {
    console.error("Add Review Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// PUT /api/reviews/:id - Update a review (only if reviewer matches)
exports.updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewer: incomingReviewer } = req.body;

    const docRef = doc(db, 'reviews', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return res.status(404).json({ error: "Review not found" });
    }

    const existingData = docSnap.data();

    // 🔐 Only allow update if reviewer name matches
    if (existingData.reviewer !== incomingReviewer) {
      return res.status(403).json({
        error: "Unauthorized: You can only edit your own reviews"
      });
    }

    // Proceed with update
    await updateDoc(docRef, req.body);
    res.json({ id, ...req.body });
  } catch (err) {
    console.error("Update Review Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/reviews/:id - Delete a review (only if reviewer matches)
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewer } = req.body; // Must send reviewer in request body

    const docRef = doc(db, 'reviews', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return res.status(404).json({ error: "Review not found" });
    }

    const existingData = docSnap.data();

    // 🔐 Only allow delete if reviewer name matches
    if (existingData.reviewer !== reviewer) {
      return res.status(403).json({
        error: "Unauthorized: You can only delete your own reviews"
      });
    }

    await deleteDoc(docRef);
    res.json({ message: "Review deleted successfully" });
  } catch (err) {
    console.error("Delete Review Error:", err);
    res.status(500).json({ error: err.message });
  }
};