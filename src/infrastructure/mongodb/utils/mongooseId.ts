import mongoose from "mongoose";

export const toMongooseId = (id?: string): mongoose.Types.ObjectId => {

    if (!id) {
        return new mongoose.Types.ObjectId();
    }

    return new mongoose.Types.ObjectId(id);
}

export const toMongooseIdArray = (ids: string[]): mongoose.Types.ObjectId[] => {
    return ids.map(toMongooseId);
}

export const toMongooseIdString = (id: mongoose.Types.ObjectId): string => {
    return id.toString();
}

export const toMongooseIdStringArray = (ids: mongoose.Types.ObjectId[]): string[] => {
    return ids.map(toMongooseIdString);
}