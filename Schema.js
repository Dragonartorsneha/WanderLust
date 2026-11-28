const Joi = require('joi');
const review = require('./models/review');

module.exports.listingschema = Joi.object({
    listing: Joi.object({
        title:Joi.string().required(),
        description:Joi.string().required(),
        image:Joi.string().allow("",null),
        price:Joi.number().required().min(0),
        location:Joi.string().required(),
        country:Joi.string().required(),
        category:Joi.string().valid("trending","rooms","iconic-cities","castles","amazing-pools","camping","farms","arctic","domes","boats")

    }).required(),
});

module.exports.reviewschema = Joi.object({
    review:Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
}).required()
});