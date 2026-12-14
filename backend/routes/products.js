const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const Product = require('../models/Product')
const fetchuser = require('../middleware/fetchuser')
const { body, validationResult } = require('express-validator')

const VALID_OPTIONS = ['SELL', 'REQUEST', 'DONATE', 'RENT']
const VALID_STATUSES = ['AVAILABLE', 'COMPLETED']
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Route1: Get all Selling items using: GET "/api/product/fetchuserproducts" . Login required(UserSpecific)
router.get('/fetchuserproducts', fetchuser, async (req, res) => {
    try {
        const products = await Product.find({ user: req.user.id }).sort({ date: -1 })
        res.json(products)
    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})

// Public marketplace listing with optional filtering & sorting
router.get('/fetchallproducts', async (req, res) => {
    try {
        const { category, college, search, status, sort } = req.query
        const filters = []

        if (category && VALID_OPTIONS.includes(category)) {
            filters.push({ Options: category })
        }
        if (college && typeof college === 'string' && college.trim()) {
            filters.push({ College: { $regex: `^${escapeRegex(college.trim())}$`, $options: 'i' } })
        }
        if (search && typeof search === 'string' && search.trim()) {
            const pattern = escapeRegex(search.trim())
            filters.push({
                $or: [
                    { Product_Name: { $regex: pattern, $options: 'i' } },
                    { Description: { $regex: pattern, $options: 'i' } }
                ]
            })
        }
        if (status && VALID_STATUSES.includes(status)) {
            if (status === 'AVAILABLE') {
                filters.push({ $or: [{ status: 'AVAILABLE' }, { status: { $exists: false } }] })
            } else {
                filters.push({ status })
            }
        }

        const query = filters.length > 0 ? { $and: filters } : {}
        const products = await Product.find(query).sort({ date: -1 }).lean()

        if (sort === 'price_asc') {
            products.sort((a, b) => (parseFloat(a.Amount) || 0) - (parseFloat(b.Amount) || 0))
        } else if (sort === 'price_desc') {
            products.sort((a, b) => (parseFloat(b.Amount) || 0) - (parseFloat(a.Amount) || 0))
        }

        res.json(products)
    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})

//Route2: Add new product in buy section using: POST "/api/product/addproduct". Login required
router.post('/addproduct', fetchuser, [
    body('Product_Name', 'Enter a valid title').trim().isLength({ min: 3 }),
    body('Description', 'Description must be between 1 and 200 characters').trim().isLength({ min: 1, max: 200 }),
    body('Options', 'Choose a valid option').isIn(VALID_OPTIONS),
    body('Owner_Name', 'Enter owner name').trim().notEmpty(),
    body('College', 'Enter college name').trim().notEmpty(),
    body('Phone', 'Must be a 10-digit number').isNumeric().isLength({ min: 10, max: 10 }),
    body('Email', 'Enter a valid email').isEmail(),
    body('Address', 'Enter an address').trim().notEmpty(),
    body('Amount', 'Enter an amount').notEmpty()
], async (req, res) => {

    try {
        const { Product_Name, Description, base64, Options, Owner_Name, College, Phone, Email, Instagram, Address, Amount } = req.body
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() })
        }

        const product = new Product({
            Product_Name, Description, image: base64, Options, Owner_Name, College, Phone, Email, Instagram, Address, Amount, user: req.user.id
        })
        const SavedProduct = await product.save()
        res.json(SavedProduct)

    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})

//Route3: Search product in buy section using: GET "/api/product/search". Login required
router.get("/search", fetchuser, async (req, res) => {
    try {
        const { product } = req.query
        if (!product || typeof product !== 'string' || !product.trim()) {
            return res.json([])
        }
        const escaped = escapeRegex(product.trim())
        const products = await Product.find({
            $or: [
                { Product_Name: { $regex: escaped, $options: 'i' } },
                { Description: { $regex: escaped, $options: 'i' } }
            ]
        }).sort({ date: -1 })
        res.json(products)
    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})

//Route4: update a product in myproducts section using PUT "/api/product/updateproduct". Login required
router.put('/updateproduct/:id', fetchuser, async (req, res) => {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).send("Invalid Product ID")
    }

    const { Product_Name, Description, Options, Amount, status } = req.body;

    try {
        const newProduct = {};
        if (Product_Name !== undefined) {
            const trimmedName = String(Product_Name).trim();
            if (trimmedName.length < 3) {
                return res.status(400).json({ error: "Product name must be at least 3 characters" });
            }
            newProduct.Product_Name = trimmedName;
        }
        if (Description !== undefined) {
            const trimmedDesc = String(Description).trim();
            if (!trimmedDesc || trimmedDesc.length > 200) {
                return res.status(400).json({ error: "Description must be between 1 and 200 characters" });
            }
            newProduct.Description = trimmedDesc;
        }
        if (Options !== undefined) {
            if (!VALID_OPTIONS.includes(Options)) {
                return res.status(400).json({ error: "Invalid option" })
            }
            newProduct.Options = Options
        }
        if (Amount !== undefined) {
            if (String(Amount).trim() === '') {
                return res.status(400).json({ error: "Amount cannot be empty" });
            }
            newProduct.Amount = String(Amount).trim();
        }
        if (status !== undefined) {
            if (!VALID_STATUSES.includes(status)) {
                return res.status(400).json({ error: "Invalid status" });
            }
            newProduct.status = status;
        }

        let product = await Product.findById(req.params.id)
        if (!product) { return res.status(404).send("Not Found") }

        if (!product.user || product.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed-This is Not Your Product");
        }

        product = await Product.findByIdAndUpdate(req.params.id, { $set: newProduct }, { new: true })
        res.json({ product });

    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})

//Route5: Delete a product in myproducts section using: DELETE "/api/product/deleteproduct". Login required
router.delete("/deleteproduct/:id", fetchuser, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).send("Invalid Product ID")
    }
    try {
        let product = await Product.findById(req.params.id)
        if (!product) { return res.status(404).send("Not Found") }

        if (!product.user || product.user.toString() !== req.user.id) {
            return res.status(401).send("Not Allowed-This is Not Your Product");
        }

        product = await Product.findByIdAndDelete(req.params.id)
        res.json({ "Success": "Product has been deleted", product: product })
    } catch (error) {
        console.error(error.message)
        res.status(500).send("Internal Server Error")
    }
})



module.exports = router;