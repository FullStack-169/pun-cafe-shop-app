import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    orderList: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OrderList',
      required: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
    collection: 'orders',
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        if (ret.orderList) ret.orderList = String(ret.orderList);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const OrderItem = mongoose.model('OrderItem', orderItemSchema);
