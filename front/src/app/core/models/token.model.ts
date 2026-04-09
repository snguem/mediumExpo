
export interface TokenModel {
    id?: number;
    name?: string;
    email?: string;
    expireDate?: Date;
    code?: string;
    type?: any;
    active?: boolean;
    username?: string;
    access?: string[];
    token?: string;
    user?: any;
    access_token?: string;
}
