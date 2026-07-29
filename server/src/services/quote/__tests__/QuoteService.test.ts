import { QuoteService } from "../QuoteService";
import Quote from "../../../db/models/Quote";


jest.mock("../../../config/database", () => ({
  sequelize: {
    transaction: jest.fn((callback) => {
      if (callback) return callback();
      return { commit: jest.fn(), rollback: jest.fn() };
    }),
  },
}));

// 2. Mock the Mapper to bypass DTO transformation during tests
jest.mock("../../../mapper", () => ({
  mapper: {
    mapArray: jest.fn((data) => data), // Returns the fake array exactly as it is
    map: jest.fn((data) => data),      // Returns the fake object exactly as it is
  },
}));

// 3. Mock the Quote Model
jest.mock("../../../db/models/Quote");

describe("QuoteService Unit Tests", () => {
  let quoteService: QuoteService;

  beforeEach(() => {
    quoteService = new QuoteService();
    jest.clearAllMocks();
  });

  test("should return quotes successfully when vendorId is valid", async () => {
    const mockQuotes = [
      { id: 1, purchaseRequestId: 10, vendorId: 3, price: 5000, status: "pending" },
      { id: 2, purchaseRequestId: 15, vendorId: 3, price: 12000, status: "accepted" },
    ];

    (Quote.findAll as jest.Mock).mockResolvedValue(mockQuotes);

    const result = await quoteService.getQuotesByVendorId(3);

    // Now the result will match mockQuotes perfectly because the mapper is mocked
    expect(result).toEqual(mockQuotes);
    expect(Quote.findAll).toHaveBeenCalledTimes(1);
    expect(Quote.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: { vendorId: 3 } })
    );
  });

  test("should handle empty results gracefully", async () => {
    (Quote.findAll as jest.Mock).mockResolvedValue([]);

    const result = await quoteService.getQuotesByVendorId(999);

    expect(result).toEqual([]);
    expect(result.length).toBe(0);
  });
});