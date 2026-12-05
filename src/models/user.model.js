
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Please provide an email"],
        trim: true,
        lowercase: true,
        match: [
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            "Please provide a valid email"
        ],
        unique: true
    },

    name: {
        type: String,
        required: [true, "Please provide a name"]
    },

    password: {
        type: String,
        required: [true, "Please provide a password"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }

}, {
    timestamps: true
});

userSchema.pre("save", async function(next) {

    if (!this.isModified("password")) {
        return 
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;

    return
});

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

const usermodel = mongoose.model("User", userSchema);

module.exports = usermodel;
