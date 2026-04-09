import { MetadataModel } from "./metadata.model";


export interface ResponseModel{
    other: number | any;
    status: string | number;
    payload: any;
    metadata: MetadataModel;
    message: string;
}

export interface ErrorModel{
    error:ResponseModel
    status: string | number;
    message: string;
}



