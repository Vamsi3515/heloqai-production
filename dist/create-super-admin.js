"use strict";
/**
 * =================================================================================
 * CREATE SUPER ADMIN USER (Clerk + Firebase)
 * =================================================================================
 * Usage:
 *  npx ts-node --esm scripts/create-super-admin.ts <email> <password>
 *
 * Requirements:
 *  - ts-node installed (npm install -D ts-node typescript tsconfig-paths)
 *  - Clerk secret key available (via env var CLERK_SECRET_KEY)
 *  - Firebase Admin initialized in /lib/firebaseAdmin.ts
 * =================================================================================
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var server_1 = require("@clerk/nextjs/server");
var firebaseAdmin_1 = require("@/lib/firebaseAdmin");
var createSuperAdmin = function () { return __awaiter(void 0, void 0, void 0, function () {
    var email, password, clerkUserId, clerkUser, firebaseUser, error_1, rollbackError_1;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                console.log("🚀 Starting super admin creation process...");
                email = process.argv[2];
                password = process.argv[3];
                if (!email || !password) {
                    console.error("❌ Error: Please provide an email and password.");
                    console.log("Usage: npx ts-node --esm scripts/create-super-admin.ts <email> <password>");
                    process.exit(1);
                }
                clerkUserId = null;
                _c.label = 1;
            case 1:
                _c.trys.push([1, 4, , 9]);
                // 1. Create user in Clerk
                console.log("\uD83D\uDC64 Creating user ".concat(email, " in Clerk..."));
                return [4 /*yield*/, server_1.clerkClient.users.createUser({
                        emailAddress: [email],
                        password: password,
                        publicMetadata: {
                            role: "super_admin",
                        },
                    })];
            case 2:
                clerkUser = _c.sent();
                clerkUserId = clerkUser.id;
                console.log("\u2705 Clerk user created successfully! User ID: ".concat(clerkUserId));
                // 2. Create user in Firebase Auth
                console.log("\uD83D\uDD25 Creating user ".concat(email, " in Firebase Auth..."));
                return [4 /*yield*/, firebaseAdmin_1.adminAuth.createUser({
                        uid: clerkUserId, // use Clerk userId as Firebase UID
                        email: email,
                        password: password,
                    })];
            case 3:
                firebaseUser = _c.sent();
                console.log("\u2705 Firebase Auth user created successfully! UID: ".concat(firebaseUser.uid));
                console.log("\n🎉 Super admin account created successfully in both systems!");
                return [3 /*break*/, 9];
            case 4:
                error_1 = _c.sent();
                console.error("❌ An error occurred during the creation process.");
                if (!clerkUserId) return [3 /*break*/, 8];
                _c.label = 5;
            case 5:
                _c.trys.push([5, 7, , 8]);
                return [4 /*yield*/, server_1.clerkClient.users.deleteUser(clerkUserId)];
            case 6:
                _c.sent();
                console.log("🗑️ Rolled back: Clerk user deleted.");
                return [3 /*break*/, 8];
            case 7:
                rollbackError_1 = _c.sent();
                console.error("⚠️ Failed to rollback Clerk user:", rollbackError_1);
                return [3 /*break*/, 8];
            case 8:
                if (error_1 === null || error_1 === void 0 ? void 0 : error_1.errors) {
                    console.error("Clerk Error:", (_a = error_1.errors[0]) === null || _a === void 0 ? void 0 : _a.longMessage);
                }
                else if ((_b = error_1.code) === null || _b === void 0 ? void 0 : _b.startsWith("auth/")) {
                    console.error("Firebase Error:", error_1.message);
                }
                else {
                    console.error("Unknown Error:", error_1);
                }
                process.exit(1);
                return [3 /*break*/, 9];
            case 9: return [2 /*return*/];
        }
    });
}); };
createSuperAdmin();
